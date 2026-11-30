import { Injectable, signal } from '@angular/core';
import { TURMA_ATUAL, TURMAS, Turma } from '../modelos/turma';

/**
 * Guarda a turma selecionada pelo professor e permite trocar de turma.
 * A escolha fica salva no navegador, então sobrevive a recargas.
 * A lista de turmas vem de `TURMAS` (em `modelos/turma.ts`); basta
 * acrescentar novas turmas lá para habilitar a seleção na tela inicial.
 */
@Injectable({ providedIn: 'root' })
export class ServicoTurma {
  private readonly CHAVE = 'amor-que-toca:turma-selecionada';

  readonly turmas: Turma[] = TURMAS;

  private selecionada = signal<Turma>(this.carregar());

  readonly turmaAtual = this.selecionada.asReadonly();

  private carregar(): Turma {
    try {
      const id = localStorage.getItem(this.CHAVE);
      const encontrada = TURMAS.find((turma) => turma.id === id);
      return encontrada ?? TURMA_ATUAL;
    } catch {
      return TURMA_ATUAL;
    }
  }

  selecionar(turma: Turma) {
    this.selecionada.set(turma);
    try {
      localStorage.setItem(this.CHAVE, turma.id);
    } catch {
      // Ignora falhas de armazenamento (modo privado, etc.).
    }
  }
}