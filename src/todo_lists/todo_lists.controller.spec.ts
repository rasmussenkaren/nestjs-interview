import { Test, TestingModule } from '@nestjs/testing';
import { TodoListsController } from './todo_lists.controller';
import { TodoListsService } from './todo_lists.service';
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TodoList } from './todo_list.entity';
import { Item } from '../items/item.entity';

describe('TodoListsController', () => {
  let app: INestApplication;
  let todoListsController: TodoListsController;
  let todoListRepositoryMock: jest.Mocked<Record<string, jest.Mock>>;
  let itemRepositoryMock: jest.Mocked<Record<string, jest.Mock>>;

  beforeEach(async () => {
    todoListRepositoryMock = {
      find: jest.fn(),
      findOneBy: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      create: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn(),
      })),
    };

    itemRepositoryMock = {
      createQueryBuilder: jest.fn(() => ({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn(),
      })),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodoListsController],
      providers: [
        TodoListsService,
        {
          provide: getRepositoryToken(TodoList),
          useValue: todoListRepositoryMock,
        },
        {
          provide: getRepositoryToken(Item),
          useValue: itemRepositoryMock,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    todoListsController = module.get<TodoListsController>(TodoListsController);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('index', () => {
    it('should return all todo lists', async () => {
      const mockTodoLists = [
        { id: 1, name: 'Shopping List', items: [{ id: 1, description: 'A' }] },
        { id: 2, name: 'Work Tasks', items: [{ id: 2, description: 'B' }] },
      ];

      const queryBuilderMock = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockTodoLists),
      };

      todoListRepositoryMock.createQueryBuilder.mockReturnValue(
        queryBuilderMock,
      );

      const result = await todoListsController.index();

      expect(result).toEqual(mockTodoLists);
    });
  });

  describe('show', () => {
    it('should return a single todo list by id', async () => {
      const mockTodoList = { id: 1, name: 'Shopping List' };
      todoListRepositoryMock.findOneBy.mockResolvedValue(mockTodoList);
      const result = await todoListsController.show({ todoListId: 1 });
      expect(result).toEqual(mockTodoList);
    });
  });

  describe('create', () => {
    it('should create a new todo list', async () => {
      const createDto = { name: 'New List' };
      const mockCreatedTodoList = { id: 1, name: 'New List' };

      todoListRepositoryMock.create.mockReturnValue(mockCreatedTodoList);
      todoListRepositoryMock.save.mockResolvedValue(mockCreatedTodoList);

      const result = await todoListsController.create(createDto);

      expect(result).toEqual(mockCreatedTodoList);
    });
  });

  describe('update', () => {
    it('should update an existing todo list', async () => {
      const updateDto = { name: 'Updated List' };
      const existingTodoList = { id: 1, name: 'Old Name' };
      const updatedTodoList = { id: 1, name: 'Updated List' };

      todoListRepositoryMock.findOneBy.mockResolvedValue(existingTodoList);
      todoListRepositoryMock.save.mockResolvedValue(updatedTodoList);

      const result = await todoListsController.update(
        { todoListId: '1' },
        updateDto,
      );

      expect(result).toEqual(updatedTodoList);
    });
  });

  describe('delete', () => {
    it('should delete a todo list', async () => {
      todoListRepositoryMock.delete.mockResolvedValue({ affected: 1 });
      await todoListsController.delete({ todoListId: 1 });
      expect(todoListRepositoryMock.delete).toHaveBeenCalledWith(1);
    });
  });

  describe('getItems', () => {
    it('should return items of a todo list', async () => {
      const mockTodoList = {
        id: 1,
        name: 'Shopping List',
        items: [{ id: 1, description: 'Buy milk' }],
      };
      todoListRepositoryMock.findOne.mockResolvedValue(mockTodoList);

      const result = await todoListsController.getItems({ todoListId: 1 });

      expect(result).toEqual(mockTodoList.items);
    });

    it('should throw NotFoundException if todo list not found', async () => {
      todoListRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        todoListsController.getItems({ todoListId: 999 }),
      ).rejects.toThrow('TodoList with ID 999 not found');
    });
  });

  describe('completeAllItems', () => {
    it('should complete all items of a todo list', async () => {
      const mockTodoList = { id: 1, items: [{ id: 1, completed: false }] };
      todoListRepositoryMock.findOne.mockResolvedValue(mockTodoList);

      const queryBuilderMock = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };
      itemRepositoryMock.createQueryBuilder.mockReturnValue(queryBuilderMock);

      const result = await todoListsController.completeAllItems(
        { todoListId: 1 },
        { complete: true },
      );

      expect(todoListRepositoryMock.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['items'],
      });
      expect(itemRepositoryMock.createQueryBuilder).toHaveBeenCalled();
      expect(queryBuilderMock.update).toHaveBeenCalledWith(Item);
      expect(queryBuilderMock.set).toHaveBeenCalledWith({ completed: true });
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'todoList.id = :todoListId',
        { todoListId: 1 },
      );
      expect(queryBuilderMock.execute).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should do nothing if no items', async () => {
      todoListRepositoryMock.findOne.mockResolvedValue({ id: 1, items: [] });

      await todoListsController.completeAllItems(
        { todoListId: 1 },
        { complete: true },
      );

      expect(itemRepositoryMock.createQueryBuilder).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if todo list not found', async () => {
      todoListRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        todoListsController.completeAllItems(
          { todoListId: 999 },
          { complete: true },
        ),
      ).rejects.toThrow('TodoList with ID 999 not found');
    });
  });
});
