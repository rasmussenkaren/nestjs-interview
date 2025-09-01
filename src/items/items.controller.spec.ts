import { Test, TestingModule } from '@nestjs/testing';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Item } from './item.entity';

describe('ItemsController', () => {
  let app: INestApplication;
  let itemsController: ItemsController;
  let itemRepositoryMock: jest.Mocked<Record<string, jest.Mock>>;

  beforeEach(async () => {
    itemRepositoryMock = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      create: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn(),
      })),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemsController],
      providers: [
        ItemsService,
        {
          provide: getRepositoryToken(Item),
          useValue: itemRepositoryMock,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    itemsController = module.get<ItemsController>(ItemsController);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('index', () => {
    it('should return all items', async () => {
      const mockItems = [
        {
          id: 1,
          description: 'Buy milk',
          completed: false,
          todoList: { id: 1, name: 'Shopping List', items: [] },
        },
        {
          id: 2,
          description: 'Pay electricity bill',
          completed: false,
          todoList: { id: 2, name: 'Household' },
        },
      ];

      itemRepositoryMock.find.mockResolvedValue(mockItems);

      const result = await itemsController.index();

      expect(result).toEqual(mockItems);
      expect(itemRepositoryMock.find).toHaveBeenCalledWith({
        relations: ['todoList'],
      });
    });
  });

  describe('show', () => {
    it('should return a single item by id', async () => {
      const mockItem = {
        id: 1,
        description: 'Buy milk',
        completed: false,
        todoList: { id: 1, name: 'Shopping List', items: [] },
      };

      itemRepositoryMock.findOne.mockResolvedValue(mockItem);

      const result = await itemsController.show({ itemId: 1 });

      expect(result).toEqual(mockItem);
    });
  });

  describe('create', () => {
    it('should create a new item', async () => {
      const createDto = {
        description: 'New Item',
        completed: false,
        todo_list_id: 1,
      };
      const mockCreatedItem = {
        id: 1,
        description: 'New Item',
        completed: false,
        todoList: { id: 1, name: 'Todo list' },
      };

      itemRepositoryMock.create.mockReturnValue(mockCreatedItem);
      itemRepositoryMock.save.mockResolvedValue(mockCreatedItem);

      const result = await itemsController.create(createDto);

      expect(result).toEqual(mockCreatedItem);
      expect(itemRepositoryMock.create).toHaveBeenCalledWith({
        description: 'New Item',
        completed: false,
      });
      expect(itemRepositoryMock.save).toHaveBeenCalledWith(mockCreatedItem);
    });
  });

  describe('update', () => {
    it('should update an existing item', async () => {
      const updateDto = {
        description: 'Updated Item',
        completed: true,
      };

      const queryBuilderMock = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };

      itemRepositoryMock.createQueryBuilder.mockReturnValue(queryBuilderMock);

      const result = await itemsController.update({ itemId: 1 }, updateDto);

      expect(itemRepositoryMock.createQueryBuilder).toHaveBeenCalled();
      expect(queryBuilderMock.update).toHaveBeenCalledWith(Item);
      expect(queryBuilderMock.set).toHaveBeenCalledWith(updateDto);
      expect(queryBuilderMock.where).toHaveBeenCalledWith('id = :id', {
        id: 1,
      });
      expect(queryBuilderMock.execute).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });

  describe('delete', () => {
    it('should delete an item', async () => {
      itemRepositoryMock.delete.mockResolvedValue({ affected: 1 });

      await itemsController.delete({ itemId: 1 });

      expect(itemRepositoryMock.delete).toHaveBeenCalledWith(1);
    });
  });

  describe('toggleComplete', () => {
    const scenarios = [
      { initial: false, expected: true },
      { initial: true, expected: false },
    ];

    test.each(scenarios)(
      'should toggle item completion from $initial to $expected',
      async ({ initial, expected }) => {
        const existingItem = {
          id: 1,
          description: 'Test Item',
          completed: initial,
          todoList: { id: 1 },
        };
        const toggledItem = { ...existingItem, completed: expected };

        itemRepositoryMock.findOne.mockResolvedValue(existingItem);
        itemRepositoryMock.save.mockResolvedValue(toggledItem);

        const result = await itemsController.toggleComplete({ itemId: 1 });

        expect(result).toEqual(toggledItem);
        expect(result.completed).toBe(expected);
        expect(itemRepositoryMock.save).toHaveBeenCalledWith(toggledItem);
      },
    );
  });
});
