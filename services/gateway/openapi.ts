import type { OpenAPIObject, ReferenceObject, RequestBodyObject, ResponseObject, SchemaObject } from '@nestjs/swagger';
import { schemaRef, schemas } from './openapi.schemas.js';

const qrCode = 'df53d030-c003-4198-8dfa-cac40f40b2ef';
const phone = '+12025550123';
const challengeId = '097a4ebf-1425-4db4-b045-bcfa099d95b7';
const cafeAndQr = { qr_code: qrCode, cafe_id: 1 };
const takeCup = { ...cafeAndQr, taken_at: '2026-12-01T10:00:00+03:00' };
const anonymousRental = {
  id: 21,
  cup_id: 7,
  client_id: null,
  from_cafe: 1,
  to_cafe: null,
  taken_at: takeCup.taken_at,
  returned_at: null,
  deposit_amount: '10.00',
};
const returnedRental = {
  id: 11,
  cup_id: 5,
  client_id: 3,
  from_cafe: 1,
  to_cafe: 2,
  taken_at: '2026-06-02T10:00:00+03:00',
  returned_at: '2026-12-01T12:00:00+03:00',
  deposit_amount: '10.00',
};
const weeklyReport = {
  transactions: [returnedRental, anonymousRental],
  settlements: [{ debtor_cafe_id: 1, creditor_cafe_id: 2, amount: '10.00' }],
};
const weeklyCsv = [
  'id,cup_id,client_id,from_cafe,to_cafe,taken_at,returned_at,deposit_amount',
  '11,5,3,1,2,2026-06-02T10:00:00+03:00,2026-12-01T12:00:00+03:00,10.00',
  '21,7,,1,,2026-12-01T10:00:00+03:00,,10.00',
].join('\r\n');

function body(name: string, example: object): RequestBodyObject {
  return { required: true, content: { 'application/json': { schema: schemaRef(name), example } } };
}

function jsonResponse(description: string, schema: SchemaObject | ReferenceObject, example: object): ResponseObject {
  return { description, content: { 'application/json': { schema, example } } };
}

function errorResponse(statusCode: number, codes: Record<string, string>): ResponseObject {
  return {
    description: Object.values(codes).join(' '),
    content: {
      'application/json': {
        schema: schemaRef('Error'),
        examples: Object.fromEntries(Object.entries(codes).map(([code, message]) => [
          code, { value: { statusCode, code, message } },
        ])),
      },
    },
  };
}

function authenticated(...roles: ('barista' | 'visitor')[]) {
  return { security: [{ bearerAuth: [] }], 'x-roles': roles };
}

const validationError = errorResponse(400, { VALIDATION_ERROR: 'Проверьте поля запроса.' });
const unauthorized = errorResponse(401, { UNAUTHORIZED: 'Требуется действующая сессия.' });
const forbidden = errorResponse(403, { FORBIDDEN: 'У аккаунта нет доступа к этой операции.' });
const notFound = errorResponse(404, { NOT_FOUND: 'Стакан или связанная запись не найдены.' });
const cupStateConflict = errorResponse(409, { CUP_STATE_CONFLICT: 'Состояние стакана не допускает эту операцию.' });
const authenticatedErrors = { 401: unauthorized, 403: forbidden };
const cupErrors = { 400: validationError, ...authenticatedErrors, 404: notFound };

export const openApi: OpenAPIObject = {
  openapi: '3.0.3',
  info: {
    title: 'Круг API',
    version: '0.1.0',
    description: 'Публичный контракт Gateway для приложений бариста и посетителя. Используйте схемы и примеры для моков первого этапа.',
  },
  servers: [{ url: '/' }],
  components: {
    schemas,
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  },
  paths: {
    '/auth/otp/start': {
      post: {
        tags: ['Вход'],
        operationId: 'startOtp',
        summary: 'Запросить SMS с кодом',
        description: 'Публичный маршрут для бариста и посетителей. Отправка SMS выполняется асинхронно.',
        security: [],
        requestBody: body('StartOtpRequest', { phone }),
        responses: {
          202: jsonResponse('Запрос принят.', schemaRef('OtpChallenge'), {
            challenge_id: challengeId, expires_at: '2026-12-01T09:05:00+03:00',
          }),
          400: validationError,
          429: errorResponse(429, { OTP_RATE_LIMIT: 'Слишком много запросов на отправку кода.' }),
        },
      },
    },
    '/auth/otp/verify': {
      post: {
        tags: ['Вход'],
        operationId: 'verifyOtp',
        summary: 'Войти по коду из SMS',
        description: 'Публичный маршрут для бариста и посетителей. Роль и кофейню сотрудника определяет Auth.',
        security: [],
        requestBody: body('VerifyOtpRequest', { challenge_id: challengeId, code: '012345' }),
        responses: {
          200: {
            description: 'Сессия создана.',
            content: {
              'application/json': {
                schema: schemaRef('Session'),
                examples: {
                  barista: {
                    value: { access_token: '<JWT>', token_type: 'Bearer', expires_in: 900, role: 'barista', cafe_id: 1 },
                  },
                  visitor: {
                    value: { access_token: '<JWT>', token_type: 'Bearer', expires_in: 900, role: 'visitor', cafe_id: null },
                  },
                },
              },
            },
          },
          400: validationError,
          401: errorResponse(401, { OTP_INVALID: 'Код неверный или больше не действует.' }),
          429: errorResponse(429, { OTP_ATTEMPTS_EXHAUSTED: 'Попытки проверки исчерпаны. Запросите новый код.' }),
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Вход'],
        operationId: 'logout',
        summary: 'Завершить текущую сессию',
        ...authenticated('barista', 'visitor'),
        responses: { 204: { description: 'Сессия отозвана.' }, ...authenticatedErrors },
      },
    },
    '/clients': {
      post: {
        tags: ['Посетитель'],
        operationId: 'registerClient',
        summary: 'Зарегистрировать профиль посетителя',
        ...authenticated('visitor'),
        requestBody: body('RegisterClientRequest', { name: 'Саша', contact: phone }),
        responses: {
          201: jsonResponse('Профиль создан для текущего аккаунта.', schemaRef('Client'), { id: 3, name: 'Саша', contact: phone }),
          400: validationError,
          ...authenticatedErrors,
          409: errorResponse(409, { CLIENT_PROFILE_EXISTS: 'У этого аккаунта уже есть профиль.' }),
        },
      },
    },
    '/cups': {
      post: {
        tags: ['Стаканы'],
        operationId: 'registerCup',
        summary: 'Зарегистрировать стакан в кофейне бариста',
        ...authenticated('barista'),
        requestBody: body('RegisterCupRequest', { holder_cafe_id: 1, deposit_amount: '10.00' }),
        responses: {
          201: jsonResponse('Готовый стакан зарегистрирован. В QR записывается значение qr_code.', schemaRef('Cup'), {
            id: 7, qr_code: qrCode, status: 'ready', holder_type: 'cafe', holder_cafe_id: 1, deposit_amount: '10.00',
          }),
          ...cupErrors,
        },
      },
    },
    '/transactions': {
      get: {
        tags: ['Выдачи'],
        operationId: 'findActiveTransaction',
        summary: 'Найти открытую выдачу по QR',
        ...authenticated('barista', 'visitor'),
        description: 'Используйте id выдачи для привязки и возврата. Для существующего стакана без активной выдачи возвращается пустой массив.',
        parameters: [
          { name: 'qr_code', in: 'query', required: true, schema: { type: 'string', minLength: 1 }, example: qrCode },
          { name: 'active', in: 'query', required: true, schema: { type: 'boolean', enum: [true] } },
        ],
        responses: {
          200: jsonResponse('Открытая выдача или пустой массив.', {
            type: 'array', maxItems: 1, items: schemaRef('Transaction'),
          }, [anonymousRental]),
          ...cupErrors,
        },
      },
    },
    '/cup-lifecycle/take': {
      post: {
        tags: ['Стаканы'],
        operationId: 'takeCup',
        summary: 'Выдать стакан в кофейне бариста',
        ...authenticated('barista'),
        description: 'Передайте один идентификатор стакана — qr_code или cup_id. Если API запрашивает подтверждение мойки, повторите запрос с wash_confirmed: true.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: schemaRef('TakeCupRequest'),
              examples: {
                anonymous: { summary: 'Анонимная выдача', value: { ...takeCup, client_id: null } },
                confirmWash: { summary: 'Выдача после подтверждения мойки', value: { ...takeCup, wash_confirmed: true } },
              },
            },
          },
        },
        responses: {
          204: { description: 'Выдача создана.' },
          ...cupErrors,
          409: errorResponse(409, {
            CUP_WASH_CONFIRMATION_REQUIRED: 'Стакан точно помыт?',
            CUP_STATE_CONFLICT: 'Состояние стакана не допускает выдачу.',
          }),
        },
      },
    },
    '/cup-lifecycle/claim': {
      post: {
        tags: ['Стаканы'],
        operationId: 'claimCup',
        summary: 'Привязать открытую выдачу к своему профилю',
        ...authenticated('visitor'),
        description: 'Core определяет client_id по профилю текущего аккаунта. Повтор привязки к тому же клиенту успешен.',
        requestBody: body('ClaimCupRequest', { qr_code: qrCode, transaction_id: 21 }),
        responses: {
          204: { description: 'Выдача привязана к профилю.' },
          ...cupErrors,
          409: errorResponse(409, {
            CLIENT_PROFILE_REQUIRED: 'Зарегистрируйте профиль посетителя.',
            CUP_ALREADY_CLAIMED: 'Выдача уже привязана к другому посетителю.',
            RENTAL_NOT_ACTIVE: 'Указанная выдача уже закрыта или изменилась.',
          }),
        },
      },
    },
    '/cup-lifecycle/return': {
      post: {
        tags: ['Стаканы'],
        operationId: 'returnCup',
        summary: 'Принять стакан в кофейне бариста',
        ...authenticated('barista'),
        description: 'Стакан можно принять в любой кофейне после привязки к посетителю. deposit_amount в ответе — сумма для ручного возврата залога.',
        requestBody: body('ReturnCupRequest', {
          qr_code: qrCode, transaction_id: 21, cafe_id: 2, returned_at: returnedRental.returned_at,
        }),
        responses: {
          200: jsonResponse('Выдача закрыта, стакан переведён в dirty.', schemaRef('Transaction'), {
            ...anonymousRental, client_id: 3, to_cafe: 2, returned_at: returnedRental.returned_at,
          }),
          ...cupErrors,
          409: errorResponse(409, {
            CUP_CLAIM_REQUIRED: 'Посетитель должен привязать выдачу к своему профилю.',
            RENTAL_NOT_ACTIVE: 'Указанная выдача уже закрыта или изменилась.',
            INVALID_RETURN_DATE: 'Дата возврата раньше даты выдачи.',
          }),
        },
      },
    },
    '/cup-lifecycle/wash': {
      post: {
        tags: ['Стаканы'],
        operationId: 'washCup',
        summary: 'Отметить мойку стакана в своей кофейне',
        ...authenticated('barista'),
        requestBody: body('CafeCupRequest', cafeAndQr),
        responses: { 204: { description: 'Стакан переведён из dirty в ready.' }, ...cupErrors, 409: cupStateConflict },
      },
    },
    '/cup-lifecycle/archive': {
      post: {
        tags: ['Стаканы'],
        operationId: 'archiveCup',
        summary: 'Списать стакан в своей кофейне',
        ...authenticated('barista'),
        requestBody: body('CafeCupRequest', cafeAndQr),
        responses: {
          204: { description: 'Стакан переведён из ready или dirty в archived. История сохранена.' },
          ...cupErrors,
          409: cupStateConflict,
        },
      },
    },
    '/settlements/weekly': {
      get: {
        tags: ['Отчёт'],
        operationId: 'getWeeklySettlements',
        summary: 'Получить недельный отчёт по транзакциям и взаиморасчётам',
        ...authenticated('barista'),
        description: 'В таблицу входят все возвраты недели и выдачи этой недели, открытые на её конец. Взаимозачёт учитывает только межкофейные возвраты за эту неделю.',
        parameters: [
          {
            name: 'week_start', in: 'query', required: true, schema: { type: 'string', format: 'date' },
            example: '2026-11-30', description: 'Дата понедельника по Europe/Minsk.',
          },
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'csv'], default: 'json' } },
        ],
        responses: {
          200: {
            description: 'JSON содержит таблицу и отдельный итог. CSV содержит таблицу транзакций.',
            content: {
              'application/json': { schema: schemaRef('WeeklyReport'), example: weeklyReport },
              'text/csv': { schema: { type: 'string' }, example: weeklyCsv },
            },
          },
          400: errorResponse(400, {
            INVALID_WEEK_START: 'Укажите дату понедельника в формате YYYY-MM-DD.',
            VALIDATION_ERROR: 'Для format допустимы json и csv.',
          }),
          ...authenticatedErrors,
        },
      },
    },
  },
};
