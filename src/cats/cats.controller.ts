import { Body, Controller, Get, Post } from '@nestjs/common';

@Controller('cats')
export class CatsController {
    cats = ["Barsik"]
    @Get()
    getCats() {
        return this.cats
    }



    @Post()
    create(@Body('name') cat: string) {
        return this.cats.push(cat);
    }

}
