import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './item.entity';
import { CreateItemDto } from './dtos/create-item.dto';
import { UpdateItemDto } from './dtos/update-item.dto';
import { TodoList } from '../todo_lists/todo_list.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
  ) {}

  async all(): Promise<Item[]> {
    return this.itemsRepository.find({
      relations: ['todoList'],
    });
  }

  async get(id: number): Promise<Item | null> {
    return this.itemsRepository.findOne({
      where: { id },
      relations: ['todoList'],
    });
  }

  async create(dto: CreateItemDto): Promise<Item> {
    const { todo_list_id, ...itemData } = dto;

    const item = this.itemsRepository.create(itemData);
    item.todoList = { id: todo_list_id } as TodoList;

    return await this.itemsRepository.save(item);
  }

  async update(id: number, dto: UpdateItemDto): Promise<void> {
    await this.itemsRepository
      .createQueryBuilder()
      .update(Item)
      .set(dto)
      .where('id = :id', { id })
      .execute();
  }

  async delete(id: number): Promise<void> {
    await this.itemsRepository.delete(id);
  }

  async toggleComplete(id: number): Promise<Item> {
    const item = await this.get(id);

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    // Toggle the item's status: if it's completed, mark it as incomplete and viceversa
    item.completed = !item.completed;
    return await this.itemsRepository.save(item);
  }
}
