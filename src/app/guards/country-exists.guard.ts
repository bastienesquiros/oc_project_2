import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { DataService } from '../services/data.service';

export const countryExistsGuard: CanActivateFn = (route) => {
  const dataService = inject(DataService);
  const router = inject(Router);
  const countryName = route.paramMap.get('countryName');

  if (!countryName) {
    return router.createUrlTree(['not-found']);
  }

  return dataService.getCountryByName(decodeURIComponent(countryName)).pipe(
    map((country) => country ? true : router.createUrlTree(['not-found']))
  );
};
