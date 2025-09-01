import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Patch,
} from '@nestjs/common';
import { CreateItemDto } from './dtos/create-item.dto';
import { UpdateItemDto } from './dtos/update-item.dto';
import { Item } from './item.entity';
import { ItemsService } from './items.service';

@Controller('api/items')
export class ItemsController {
  constructor(private itemsService: ItemsService) {}

  @Get()
  index(): Promise<Item[]> {
    return this.itemsService.all();
  }

  @Get('/:itemId')
  show(@Param() param: { itemId: number }): Promise<Item | null> {
    return this.itemsService.get(param.itemId);
  }

  @Post()
  create(@Body() dto: CreateItemDto): Promise<Item> {
    return this.itemsService.create(dto);
  }

  @Put('/:itemId')
  update(
    @Param() param: { itemId: number },
    @Body() dto: UpdateItemDto,
  ): Promise<void> {
    return this.itemsService.update(param.itemId, dto);
  }

  @Delete('/:itemId')
  delete(@Param() param: { itemId: number }): Promise<void> {
    return this.itemsService.delete(param.itemId);
  }

  @Patch('/:itemId/toggle')
  toggleComplete(@Param() param: { itemId: number }): Promise<Item> {
    return this.itemsService.toggleComplete(param.itemId);
  }
}
