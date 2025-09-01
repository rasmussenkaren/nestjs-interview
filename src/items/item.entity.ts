import { TodoList } from '../todo_lists/todo_list.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';

@Entity()
export class Item {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  description: string;

  @Column({ default: false })
  completed: boolean;

  @ManyToOne(() => TodoList, (todoList) => todoList.items, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  todoList: TodoList;
}
