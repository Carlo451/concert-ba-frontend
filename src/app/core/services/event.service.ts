import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ConcertEvent } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/events`;

  list(): Observable<ConcertEvent[]> {
    return this.http.get<ConcertEvent[]>(this.base);
  }

  get(id: number): Observable<ConcertEvent> {
    return this.http.get<ConcertEvent>(`${this.base}/${id}`);
  }

  /**
   * Books a seat for the given user. Backend returns the updated event.
   */
  book(eventId: number, userId: number): Observable<ConcertEvent> {
    return this.http.post<ConcertEvent>(`${this.base}/${eventId}/bookings`, {
      userId,
    });
  }
}
