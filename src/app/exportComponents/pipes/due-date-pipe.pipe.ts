import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: false,
  name: 'dueDateAgo',
})
export class DueDateAgoPipe implements PipeTransform {
  transform(dueDate: string | Date): string {
    const currentDateStart = new Date();
    currentDateStart.setHours(0, 0, 0, 0); // Current date starting at 00:00

    const dueDateStart = new Date(dueDate);
    dueDateStart.setHours(23, 59, 59, 999); // Due date ending at 23:59

    const currentDate = new Date();
    const differenceInTime = dueDateStart.getTime() - currentDate.getTime();
    const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24));

    if (differenceInDays === 0) {
      const differenceInHours = Math.ceil(
        (dueDateStart.getTime() - currentDate.getTime()) / (1000 * 3600)
      );

      if (differenceInHours > 0) {
        return differenceInHours === 1
          ? `In 1 hour`
          : `In ${differenceInHours} hours`;
      } else if (differenceInHours < 0) {
        const pastHours = Math.abs(differenceInHours);
        return pastHours === 1 ? `1 hour ago` : `${pastHours} hours ago`;
      } else {
        return `Due now`;
      }
    }

    if (Math.abs(differenceInDays) >= 365) {
      const years = Math.floor(Math.abs(differenceInDays) / 365);
      if (differenceInDays > 0) {
        return years === 1 ? `In 1 year` : `In ${years} years`;
      } else {
        return years === 1 ? `1 year ago` : `${years} years ago`;
      }
    } else if (Math.abs(differenceInDays) >= 30) {
      const months = Math.floor(Math.abs(differenceInDays) / 30);
      if (differenceInDays > 0) {
        return months === 1 ? `In 1 month` : `In ${months} months`;
      } else {
        return months === 1 ? `1 month ago` : `${months} months ago`;
      }
    } else if (Math.abs(differenceInDays) >= 7) {
      const weeks = Math.floor(Math.abs(differenceInDays) / 7);
      if (differenceInDays > 0) {
        return weeks === 1 ? `In 1 week` : `In ${weeks} weeks`;
      } else {
        return weeks === 1 ? `1 week ago` : `${weeks} weeks ago`;
      }
    } else if (differenceInDays > 0) {
      return differenceInDays === 1 ? `In 1 day` : `In ${differenceInDays} days`;
    } else {
      const pastDays = Math.abs(differenceInDays);
      return pastDays === 1 ? `1 day ago` : `${pastDays} days ago`;
    }
  }
}
