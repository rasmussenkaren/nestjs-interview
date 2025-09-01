import { IsNotEmpty, Matches } from 'class-validator';

export class CreateItemDto {
  @IsNotEmpty()
  @Matches(/\S/, { message: 'Description cannot be empty' })
  description: string;

  completed?: boolean;

  todo_list_id: number;
}
