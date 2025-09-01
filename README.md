# nextjs-interview / TodoApi

[![Open in Coder](https://dev.crunchloop.io/open-in-coder.svg)](https://dev.crunchloop.io/templates/fly-containers/workspace?param.Git%20Repository=git@github.com:crunchloop/nextjs-interview.git)

This is a simple Todo List API built in Nest JS and Typescript. This project is currently being used for Javascript/Typescript full-stack candidates.

## Installation

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

Check integration tests at: (https://github.com/crunchloop/interview-tests)

## Contact

- Martín Fernández (mfernandez@crunchloop.io)

## About Crunchloop

![crunchloop](https://s3.amazonaws.com/crunchloop.io/logo-blue.png)

We strongly believe in giving back :rocket:. Let's work together [`Get in touch`](https://crunchloop.io/#contact).

---

### Prerequisites

- Node.js
- npm (or yarn/pnpm)
- PostgreSQL database (or Docker for containerized setup)

### API Endpoints

#### Todo Lists (`/api/todolists`)

- `GET /api/todolists` - Get all todo lists
- `GET /api/todolists/:todoListId` - Get specific todo list
- `POST /api/todolists` - Create new todo list
- `PUT /api/todolists/:todoListId` - Update todo list
- `DELETE /api/todolists/:todoListId` - Delete todo list
- `GET /api/todolists/:todoListId/items` - Get all items in a todo list
- `POST /api/todolists/:todoListId/complete-all` - Mark all items as complete/incomplete

#### Items (`/api/items`)

- `GET /api/items` - Get all items
- `GET /api/items/:itemId` - Get specific item
- `POST /api/items` - Create new item
- `PUT /api/items/:itemId` - Update item
- `DELETE /api/items/:itemId` - Delete item
- `PATCH /api/items/:itemId/toggle` - Toggle item completion status

### Environment Configuration

The application uses environment variables for configuration. See `.env.example` for required variables.

**Required Environment Variables:**

- `DB_HOST`: Database host (default: localhost)
- `DB_PORT`: Database port (default: 5432)
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `DB_DATABASE`: Database name

### Data Transfer Objects (DTOs)

The application uses DTOs for input validation and data transformation:

- **CreateTodoListDto**: For creating new todo lists
- **UpdateTodoListDto**: For updating existing todo lists
- **CreateItemDto**: For creating new items
- **UpdateItemDto**: For updating existing items

### Dependencies

The project now includes the following packages to handle input validation and transformation:

- **class-validator**: Provides decorators to validate DTOs and prevent invalid data, such as empty names or descriptions for todo lists and items.
- **class-transformer**: Used to transform input data, e.g., trimming whitespace from strings before validation.

These dependencies are applied in DTOs such as:

- **CreateTodoListDto**: Ensures `name` cannot be empty or only whitespace.
- **UpdateTodoListDto**: Validates updated `name` values.
- **CreateItemDto**: Ensures `description` cannot be empty or only whitespace.
- **UpdateItemDto**: Validates updated `description` values.

### Database Relationships

- **TodoList and Item**: One-to-many relationship
- **Cascade Operations**: Deleting a todo list also deletes all its associated items
- **Referential Integrity**: Items cannot exist without a parent todo list

### Testing the API

#### Create a Todo List

```bash
curl -X POST http://localhost:3000/api/todolists \
  -H "Content-Type: application/json" \
  -d '{"name": "Shopping List"}'
```

#### Add an Item

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"description": "Buy milk", "todo_list_id": 1}'
```

#### Get All Todo Lists

```bash
curl http://localhost:3000/api/todolists
```

Besides using `curl` commands, you can also test the API using various tools and methods:

#### Using Insomnia or Postman

You can create requests manually:

**Base URL:** `http://localhost:3000`

**Headers:**

```
Content-Type: application/json
```

**Example Requests:**

1. **Create Todo List**
   - Method: `POST`
   - Endpoint: `/api/todolists`
   - Body: `{"name": "Shopping List"}`

2. **Create Item**
   - Method: `POST`
   - Endpoint: `/api/items`
   - Body: `{"description": "Buy milk", "todo_list_id": 1}`

3. **Get All Todo Lists with their associated items**
   - Method: `GET`
   - Endpoint: `/api/todolists`

4. **Get Specific Todo List**
   - Method: `GET`
   - Endpoint: `/api/todolists/1`

5. **Update Todo List**
   - Method: `PUT`
   - Endpoint: `/api/todolists/1`
   - Body: `{"name": "Updated Shopping List"}`

6. **Delete Todo List**
   - Method: `DELETE`
   - Endpoint: `/api/todolists/1`

#### Running Unit Tests

The project includes tests that you can run to verify the API functionality:

```bash
# Run all unit tests
npm run test

# Run specific test file
npm run test -- todo_lists.controller.spec.ts
npm run test -- items.controller.spec.ts
```
