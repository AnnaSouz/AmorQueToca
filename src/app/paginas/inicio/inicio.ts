import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Aluno } from '../../modelos/aluno';
import { Presenca } from '../../modelos/presenca';
import { Turma } from '../../modelos/turma';
import { RepositorioAlunos } from '../../repositorios/repositorio-alunos';
import { RepositorioPresencas } from '../../repositorios/repositorio-presencas';
import { Autenticacao } from '../../servicos/autenticacao';
import { EvasaoService } from '../../servicos/evasao-service';
import { ServicoTurma } from '../../servicos/servico-turma';

@Component({
  selector: 'app-inicio',
  imports: [MatButtonModule, MatCardModule, MatFormFieldModule, MatSelectModule],
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {
  private autenticacao = inject(Autenticacao);
  private roteador = inject(Router);
  private repositorioAlunos = inject(RepositorioAlunos);
  private repositorioPresencas = inject(RepositorioPresencas);
  private evasao = inject(EvasaoService);
  readonly servicoTurma = inject(ServicoTurma);

  professor = this.autenticacao.nomeUsuario();
  turma = this.servicoTurma.turmaAtual;

  alunos = signal<Aluno[]>([]);
  presencas = signal<Presenca[]>([]);

  constructor() {
    const id = this.turma().id;
    this.repositorioAlunos.observarAtivos(id).subscribe((lista) => this.alunos.set(lista));
    this.repositorioPresencas.observarPorTurma(id).subscribe((lista) => this.presencas.set(lista));
  }

  // Quantidade de alunos com 3 faltas consecutivas (calculado em tempo real).
  alunosEmRisco = computed(() => this.evasao.contarAlunosEmRisco(this.presencas()));

  fazerChamada() {
    this.roteador.navigate(['/chamada']);
  }

  gerenciarAlunos() {
    this.roteador.navigate(['/alunos']);
  }

  selecionarTurma(turma: Turma) {
    this.servicoTurma.selecionar(turma);
    // Recarrega os dados da turma recém-selecionada.
    const id = turma.id;
    this.repositorioAlunos.observarAtivos(id).subscribe((lista) => this.alunos.set(lista));
    this.repositorioPresencas.observarPorTurma(id).subscribe((lista) => this.presencas.set(lista));
  }

  async sair() {
    await this.autenticacao.sair();
    this.roteador.navigate(['/']);
  }
}