import { IsNotEmpty, Matches } from 'class-validator';

export class CreateTodoListDto {
  @IsNotEmpty()
  @Matches(/\S/, { message: 'Name cannot be empty' })
  name: string;
}
