import { Injectable } from '@angular/core';
import { Presenca } from '../modelos/presenca';

@Injectable({ providedIn: 'root' })
export class EvasaoService {
  readonly limiteDeFaltas = 3;

  // Recebe as presenças de um aluno e diz se as 3 mais recentes são faltas.
  estaEmRisco(presencas: Presenca[]): boolean {
    const recentes = [...presencas]
      .sort((a, b) => b.data.localeCompare(a.data))
      .slice(0, this.limiteDeFaltas);

    return (
      recentes.length === this.limiteDeFaltas &&
      recentes.every((presenca) => presenca.status === 'falta')
    );
  }

  // Conta quantos alunos, dentre as presenças informadas, estão em risco de evasão.
  contarAlunosEmRisco(presencas: Presenca[]): number {
    const porAluno = new Map<string, Presenca[]>();
    for (const presenca of presencas) {
      const historico = porAluno.get(presenca.alunoId) ?? [];
      historico.push(presenca);
      porAluno.set(presenca.alunoId, historico);
    }
    let total = 0;
    for (const historico of porAluno.values()) {
      if (this.estaEmRisco(historico)) {
        total++;
      }
    }
    return total;
  }
}