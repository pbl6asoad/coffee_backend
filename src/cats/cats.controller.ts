import { Body, Controller, Get, Post } from '@nestjs/common';
import { DatabaseService } from '@src/database/database.service.js'
@Controller('cats')
export class CatsController {
    constructor(private readonly databaseService: DatabaseService) {}
    cats = ["Barsik"]
    @Get()
    async getCats() {
        const dataBase = await this.databaseService.checkConnection()
        console.log(dataBase)
        return this.cats
    }



    @Post()
    create(@Body('name') cat: string) {
        return this.cats.push(cat);
    }

}
