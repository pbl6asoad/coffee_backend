# Архитектура жизненного цикла стакана

Целевая схема модуля `cup-lifecycle`. Модуль будем развивать постепенно в составе модульного монолита.

## Слои и зависимости

```mermaid
flowchart TD
    Client[Приложение кофейни или клиента] -->|HTTP-запрос| Presentation

    subgraph Presentation[Presentation — приём запросов]
        Controller[Контроллер, DTO, pipes и guards]
    end

    subgraph Application[Application — сценарии приложения]
        UseCase[Use case]
        Ports[Порты хранения и транзакции]
    end

    subgraph Domain[Domain — бизнес-правила]
        Model[Стакан, выдача и правила]
    end

    subgraph Infrastructure[Infrastructure — техническая реализация]
        Adapter[Адаптер TypeORM]
    end

    Controller --> UseCase
    UseCase --> Model
    UseCase --> Ports
    Adapter -. реализует .-> Ports
    Adapter --> Database[(PostgreSQL)]
```

Зависимости исходного кода направлены к приложению и доменной модели. Доменная модель не импортирует NestJS и TypeORM. Сценарий использует порты, а инфраструктура предоставляет их реализации. NestJS-модуль связывает реализации с портами через провайдеры.

## Ответственность слоёв

- **Presentation** принимает запрос, проверяет его формат и передаёт данные сценарию. Здесь находятся контроллеры и DTO, а также могут находиться pipes и guards.
- **Application** содержит сценарии и определяет последовательность действий. Порты описывают доступ к данным и границу транзакции, необходимые сценариям.
- **Domain** содержит понятия и бизнес-правила. Например, готовый стакан можно выдать, а возвращённый переводится в состояние `dirty`.
- **Infrastructure** работает с TypeORM и PostgreSQL, реализует порты, управляет транзакцией базы и преобразует данные между хранением и доменной моделью.

Сценарии жизненного цикла включают выдачу, возврат, мойку, закупку и списание стаканов. Еженедельную выгрузку взаиморасчётов рассмотрим как отдельную область после уточнения её правил.

## Выдача стакана

Запрос на выдачу содержит `cup_id`, `client_id`, `cafe_id` и `taken_at`. Сумма залога фиксируется в записи о выдаче по значению стакана на момент выдачи.

```mermaid
sequenceDiagram
    participant Client as Приложение
    participant Controller as Контроллер
    participant UseCase as TakeCupUseCase
    participant Domain as Доменная модель
    participant DB as Адаптер и PostgreSQL

    Client->>Controller: Запрос на выдачу
    Controller->>UseCase: Передать данные запроса
    UseCase->>DB: Начать транзакцию
    UseCase->>DB: Загрузить стакан с защитой от одновременной выдачи и проверить нужные данные
    DB-->>UseCase: Данные стакана и связанные данные
    UseCase->>Domain: Применить правила выдачи
    Domain-->>UseCase: Обновлённое состояние
    UseCase->>DB: Сохранить стакан и запись о выдаче
    UseCase->>DB: Завершить транзакцию
    UseCase-->>Controller: Результат операции
    Controller-->>Client: HTTP-ответ
```

Проверка состояния стакана и его изменение должны быть согласованы при одновременных запросах. Сохранение стакана и записи о выдаче выполняется в одной транзакции базы. Механизм блокировки для PostgreSQL определим при реализации адаптера.

## Целевая структура модуля

```text
src/modules/cup-lifecycle/
│
├── cup-lifecycle.module.ts
│
├── presentation/
│   ├── cup-lifecycle.controller.ts
│   └── dto/
│       └── take-cup.dto.ts
│
├── application/
│   ├── use-cases/
│   │   └── take-cup.use-case.ts
│   └── ports/
│       └── unit-of-work.ts
│
├── domain/
│   ├── cup.ts
│   └── rental.ts
│
└── infrastructure/
    └── persistence/
        └── typeorm-unit-of-work.ts
```

Структура служит ориентиром. Точные интерфейсы и способ использования существующих TypeORM-сущностей определим при реализации сценария. Название `Rental` описывает выдачу и её возврат. Существующая сущность `Transaction` хранит эти данные, поэтому имя доменного объекта не требует немедленного переименования таблицы.
