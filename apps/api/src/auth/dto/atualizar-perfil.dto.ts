import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class AtualizarPerfilDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Informe o nome.' })
  @Length(1, 80, { message: 'O nome precisa ter entre 1 e 80 caracteres.' })
  nome: string;
}
