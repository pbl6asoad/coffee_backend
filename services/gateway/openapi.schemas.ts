import type { ReferenceObject, SchemaObject } from '@nestjs/swagger';

export const schemaRef = (name: string) => ({ $ref: `#/components/schemas/${name}` });

const id = { type: 'integer', minimum: 1 } as const;
const phone = { type: 'string', pattern: '^\\+[1-9][0-9]{1,14}$' } as const;
const timestamp = { type: 'string', format: 'date-time' } as const;
const challengeId = { type: 'string', format: 'uuid' } as const;
const qrCode = { type: 'string', minLength: 1 } as const;
const amount = { type: 'string', pattern: '^[0-9]{1,8}\\.[0-9]{2}$' } as const;
const cafeAndQr = { qr_code: qrCode, cafe_id: id };

export const schemas: Record<string, SchemaObject | ReferenceObject> = {
  Error: {
    type: 'object',
    required: ['statusCode', 'code', 'message'],
    properties: {
      statusCode: { type: 'integer' },
      code: { type: 'string' },
      message: { type: 'string' },
    },
  },
  StartOtpRequest: {
    type: 'object',
    required: ['phone'],
    properties: { phone },
  },
  OtpChallenge: {
    type: 'object',
    required: ['challenge_id', 'expires_at'],
    properties: { challenge_id: challengeId, expires_at: timestamp },
  },
  VerifyOtpRequest: {
    type: 'object',
    required: ['challenge_id', 'code'],
    properties: {
      challenge_id: challengeId,
      code: { type: 'string', pattern: '^[0-9]{6}$' },
    },
  },
  Session: {
    type: 'object',
    required: ['access_token', 'token_type', 'expires_in', 'role', 'cafe_id'],
    properties: {
      access_token: { type: 'string' },
      token_type: { type: 'string', enum: ['Bearer'] },
      expires_in: { type: 'integer', minimum: 1, description: 'Срок действия токена в секундах.' },
      role: { type: 'string', enum: ['barista', 'visitor'] },
      cafe_id: { ...id, nullable: true, description: 'Кофейня бариста. Для посетителя возвращается null.' },
    },
  },
  RegisterClientRequest: {
    type: 'object',
    required: ['name', 'contact'],
    properties: {
      name: { type: 'string', minLength: 1 },
      contact: { type: 'string', minLength: 1 },
    },
  },
  Client: {
    type: 'object',
    required: ['id', 'name', 'contact'],
    properties: {
      id,
      name: { type: 'string' },
      contact: { type: 'string' },
    },
  },
  RegisterCupRequest: {
    type: 'object',
    required: ['holder_cafe_id'],
    properties: {
      holder_cafe_id: id,
      deposit_amount: { ...amount, default: '10.00' },
      photos: { type: 'array', items: { type: 'string' }, nullable: true },
    },
  },
  Cup: {
    type: 'object',
    required: ['id', 'qr_code', 'status', 'holder_type', 'holder_cafe_id', 'deposit_amount'],
    properties: {
      id,
      qr_code: qrCode,
      status: { type: 'string', enum: ['ready', 'taken', 'dirty', 'archived'] },
      holder_type: { type: 'string', enum: ['cafe', 'client'] },
      holder_cafe_id: { ...id, nullable: true },
      deposit_amount: amount,
      photos: { type: 'array', items: { type: 'string' }, nullable: true },
    },
  },
  TakeCupRequest: {
    type: 'object',
    required: ['cafe_id', 'taken_at'],
    oneOf: [{ required: ['qr_code'] }, { required: ['cup_id'] }],
    properties: {
      qr_code: qrCode,
      cup_id: id,
      cafe_id: id,
      taken_at: timestamp,
      client_id: {
        description: 'Пропущенное значение, null и пустая строка обозначают анонимную выдачу.',
        oneOf: [{ ...id, nullable: true }, { type: 'string', enum: [''] }],
      },
      wash_confirmed: { type: 'boolean', default: false },
    },
  },
  ClaimCupRequest: {
    type: 'object',
    required: ['qr_code', 'transaction_id'],
    properties: { qr_code: qrCode, transaction_id: id },
  },
  ReturnCupRequest: {
    type: 'object',
    required: ['qr_code', 'transaction_id', 'cafe_id', 'returned_at'],
    properties: { ...cafeAndQr, transaction_id: id, returned_at: timestamp },
  },
  CafeCupRequest: {
    type: 'object',
    required: ['qr_code', 'cafe_id'],
    properties: cafeAndQr,
  },
  Transaction: {
    type: 'object',
    required: ['id', 'cup_id', 'client_id', 'from_cafe', 'to_cafe', 'taken_at', 'returned_at', 'deposit_amount'],
    properties: {
      id,
      cup_id: id,
      client_id: { ...id, nullable: true },
      from_cafe: id,
      to_cafe: { ...id, nullable: true },
      taken_at: timestamp,
      returned_at: { ...timestamp, nullable: true },
      deposit_amount: amount,
    },
  },
  Settlement: {
    type: 'object',
    required: ['debtor_cafe_id', 'creditor_cafe_id', 'amount'],
    properties: {
      debtor_cafe_id: id,
      creditor_cafe_id: id,
      amount: { type: 'string', pattern: '^[0-9]+\\.[0-9]{2}$' },
    },
  },
  WeeklyReport: {
    type: 'object',
    required: ['transactions', 'settlements'],
    properties: {
      transactions: { type: 'array', items: schemaRef('Transaction') },
      settlements: { type: 'array', items: schemaRef('Settlement') },
    },
  },
};
