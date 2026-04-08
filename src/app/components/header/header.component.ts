import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Stat } from '../../models/stat.model';
import { StatCardComponent } from '../stat-card/stat-card.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  title = input.required<string>();
  stats = input<Stat[]>([]);
}
