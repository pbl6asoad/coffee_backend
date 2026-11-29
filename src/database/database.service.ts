import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm'

@Injectable()
export class DatabaseService {
    constructor(private readonly dataSource: DataSource) {}

    public async checkConnection () {
        return await this.dataSource.query('SELECT current_database()');
        // const connection = this.dataSource
        //     .createQueryBuilder()
        //     .select('clients.*')
        //     .from('clients', 'clients')
        //     .getRawMany()
    }
}
