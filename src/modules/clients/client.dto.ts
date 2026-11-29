export class CreateClientDto {
  name!: string;
  contact!: string;
}

export class UpdateClientDto {
  name?: string;
  contact?: string;
}
