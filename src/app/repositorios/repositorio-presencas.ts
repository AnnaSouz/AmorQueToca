import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, query, where, writeBatch } from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Presenca } from '../modelos/presenca';

@Injectable({ providedIn: 'root' })
export class RepositorioPresencas {
  private firestore = inject(Firestore);

  gravarVarias(presencas: Presenca[]): Promise<void> {
    const lote = writeBatch(this.firestore);
    for (const presenca of presencas) {
      lote.set(doc(this.firestore, 'presencas', presenca.id), presenca);
    }
    return lote.commit();
  }

  // Observa todas as presenças de uma turma (histórico usado no alerta de evasão).
  observarPorTurma(turmaId: string): Observable<Presenca[]> {
    const consulta = query(collection(this.firestore, 'presencas'), where('turmaId', '==', turmaId));
    return collectionData(consulta, { idField: 'id' }).pipe(
      map((documentos) =>
        documentos.map((documento) => ({
          id: documento['id'] as string,
          turmaId: documento['turmaId'] as string,
          alunoId: documento['alunoId'] as string,
          data: documento['data'] as string,
          status: documento['status'] as 'presente' | 'falta',
        })),
      ),
    );
  }
}