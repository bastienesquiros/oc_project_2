import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { switchMap } from 'rxjs/operators';
import { DataService } from '../../services/data.service';
import { Olympic } from '../../models/olympic.model';
import { Stat } from '../../models/stat.model';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrls: ['./country.component.scss'],
  standalone: true,
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountryComponent implements OnInit {
  public lineChart!: Chart<'line', number[], number>;
  public titlePage = signal('');
  public stats = signal<Stat[]>([]);

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const countryName = params.get('countryName')!;
          return this.dataService.getCountryByName(decodeURIComponent(countryName));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (olympic: Olympic | undefined) => {
          if (!olympic) return;
          this.titlePage.set(olympic.country);
          this.stats.set([
            { label: 'Number of entries', value: olympic.participations.length },
            { label: 'Total number of medals', value: this.dataService.getTotalMedals(olympic) },
            { label: 'Total number of athletes', value: this.dataService.getTotalAthletes(olympic) },
          ]);
          const years = olympic.participations.map((p) => p.year);
          const medals = olympic.participations.map((p) => p.medalsCount);
          this.buildChart(years, medals);
        },
      });
  }

  goBack(): void {
    this.router.navigate(['home']);
  }

  private buildChart(years: number[], medals: number[]): void {
    this.lineChart = new Chart('countryChart', {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Medals',
            data: medals,
            borderColor: '#0b868f',
            backgroundColor: 'rgba(11, 134, 143, 0.15)',
            pointBackgroundColor: '#0b868f',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          legend: {
            labels: { color: '#333' },
            onClick: () => {},
          },
        },
      },
    });
  }
}
