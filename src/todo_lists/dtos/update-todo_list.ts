import { IsNotEmpty, Matches } from 'class-validator';

export class UpdateTodoListDto {
  @IsNotEmpty()
  @Matches(/\S/, { message: 'Name cannot be empty' })
  name: string;
}
