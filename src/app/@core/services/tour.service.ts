import { Injectable } from '@angular/core';
import { ShepherdService } from 'angular-shepherd';
import { StepOptions } from 'shepherd.js';

@Injectable({
  providedIn: 'root',
})
export class NavigationTourService {
  constructor(private shepherdService: ShepherdService) {}

  startNavigationTour() {
    const steps: StepOptions[] = [
      {
        id: 'new-navigation',
        title: 'New Navigation Experience!',
        buttons: [
          {
            text: '1 of 2',
            classes: 'shepherd-pagination',
          },
          {
            text: 'Next',
            action: () => this.shepherdService.next(),
            classes: 'shepherd-button-primary',
          },
        ],
        attachTo: {
          element: '.new-navigation',
          on: 'bottom' as const,
        },
        classes: 'shepherd-theme-custom shepherd-step-top',
        text: `
          <div class="shepherd-content">
            <p>We've moved the <strong>Navigation bar to the top!</strong><br/><br/>
            This change gives you more space to focus on your work while
            keeping all key sections easily accessible.</p>
          </div>
        `,
      },
      {
        id: 'old-navigation-location',
        title: 'More Space, More Focus!',
        buttons: [
          {
            text: '2 of 2',
            classes: 'shepherd-pagination',
          },
          {
            text: 'GOT IT',
            action: () => this.shepherdService.complete(),
            classes: 'shepherd-button-primary',
          },
        ],
        attachTo: {
          element: '#old-navigation-location',
          on: 'right' as const,
        },
        classes: 'shepherd-theme-custom shepherd-step-left',
        text: `
          <div class="shepherd-content">
            <p>We've removed the <strong>Side Navigation</strong> to give you more working space.
            Enjoy a cleaner, more spacious experience!</p>
          </div>
        `,
      },
    ];

    this.shepherdService.defaultStepOptions = {
      cancelIcon: {
        enabled: true,
      },
      classes: 'shepherd-theme-custom',
      scrollTo: true,
      highlightClass: 'shepherd-highlight',
    };

    this.shepherdService.modal = true;
    this.shepherdService.confirmCancel = false;
    this.shepherdService.addSteps(steps);
    this.shepherdService.start();
  }

  showTourPopup() {
    return true;
  }
}
