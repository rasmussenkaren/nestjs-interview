import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTodoListDto } from './dtos/create-todo_list';
import { UpdateTodoListDto } from './dtos/update-todo_list';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TodoList } from './todo_list.entity';
import { Item } from '../items/item.entity';

@Injectable()
export class TodoListsService {
  constructor(
    @InjectRepository(TodoList)
    private readonly todoListRepository: Repository<TodoList>,
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
  ) {}

  async all(): Promise<TodoList[]> {
    return await this.todoListRepository
      .createQueryBuilder('todoList')
      .leftJoinAndSelect('todoList.items', 'item')
      .orderBy('todoList.name', 'ASC')
      .addOrderBy('item.description', 'ASC') // order items by description
      .getMany();
  }

  async get(id: number): Promise<TodoList | null> {
    return await this.todoListRepository.findOneBy({ id });
  }

  async getItems(todoListId: number): Promise<Item[]> {
    const todoList = await this.todoListRepository.findOne({
      where: { id: todoListId },
      relations: ['items'],
    });

    if (!todoList) {
      throw new NotFoundException(`TodoList with ID ${todoListId} not found`);
    }

    return todoList.items;
  }

  async create(dto: CreateTodoListDto): Promise<TodoList> {
    const todoList = this.todoListRepository.create({ name: dto.name });
    return await this.todoListRepository.save(todoList);
  }

  async update(id: number, dto: UpdateTodoListDto): Promise<TodoList> {
    return await this.todoListRepository.save({ id, ...dto } as TodoList);
  }

  async delete(id: number): Promise<void> {
    await this.todoListRepository.delete(id);
  }

  async completeAllItems(todoListId: number, complete: boolean): Promise<void> {
    const todoList = await this.todoListRepository.findOne({
      where: { id: todoListId },
      relations: ['items'],
    });

    if (!todoList) {
      throw new NotFoundException(`TodoList with ID ${todoListId} not found`);
    }

    if (todoList.items.length === 0) {
      return; // No items to complete
    }

    // Update all items to the specified completion status
    await this.itemRepository
      .createQueryBuilder()
      .update(Item)
      .set({ completed: complete })
      .where('todoList.id = :todoListId', { todoListId })
      .execute();
  }
}
