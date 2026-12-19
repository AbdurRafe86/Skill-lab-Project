import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  private readonly toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  showSuccess(text: string): void {
    this.add('success', text);
  }

  showError(text: string): void {
    this.add('error', text);
  }

  showInfo(text: string): void {
    this.add('info', text);
  }

  dismiss(id: number): void {
    this.toastsSubject.next(this.toastsSubject.value.filter(t => t.id !== id));
  }

  private add(type: ToastMessage['type'], text: string): void {
    const id = ++this.counter;
    this.toastsSubject.next([...this.toastsSubject.value, { id, type, text }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
}
