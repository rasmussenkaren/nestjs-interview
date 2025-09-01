import { IsNotEmpty, Matches } from 'class-validator';

export class UpdateItemDto {
  @IsNotEmpty()
  @Matches(/\S/, { message: 'Description cannot be empty' })
  description: string;

  completed: boolean;
}
