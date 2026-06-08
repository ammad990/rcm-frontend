import { Injectable } from '@angular/core';
import { TipsData } from '../data/tips';
@Injectable()
export class TipsService extends TipsData {
  tips = [
    // tip 1
    '<h4>How to Re-Assign Tasks</h4>' +
      '<ul class="mb-5">' +
      '    <li><p class="mb-1">To re-assign Tasks to another person: go to <b>Inbox</b> >  click on the <b>Owner’s name' +
      '</b> > <b>select a User</b> > <b>Save.</b></p></li>' +
      '    <li><p class="mb-1">The Task Owner’s name will be updated!</p></li>' +
      '    <li><p class="mb-1">Note:</p>' +
      '      <p class="mb-1 pl-5">If you’re <b>Staff</b>, you can only re-assign if the Task is currently assigned to you.</p>' +
      '      <p class="mb-1 pl-5">If you’re an <b>Admin</b>, you can always re-assign it.</p>' +
      '      <p class="mb-0"><img src="../../../../assets/images/tip1.gif" alt=""></p>' +
      '    </li>' +
      '  </ul>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">Everyone shines, given the right lighting.</h6>' +
      '    <p class="quote-author text-gray">-  Susan Cain</p>' +
      '  </div>',
    // tip 2
    '<h4>Minimize the Menu Bar</h4>' +
      '  <ul class="mb-5">' +
      '    <li><p class="mb-1">To minimize the Menu Bar: click the <b>Menu icon (three horizontal lines) at the top left' +
      '</b> of your screen.  Click it again to view the full Menu.</p></li>' +
      '    <li><p class="mb-1">With a minimized Menu Bar you can</p>' +
      '      <ul>' +
      '        <li><p class="mb-1"><b>see more on your screen</b></p></li>' +
      '        <li><p class="mb-1"><b>hover</b> over the menu buttons to see a tooltip.</p></li>' +
      '      </ul>' +
      '    </li>' +
      '  </ul>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">Keep it simple. Let\'s do the obvious thing - the common thing - ' +
      'but let’s do it uncommonly well.</h6>' +
      '    <p class="quote-author text-gray">-  Leo Burnett</p>' +
      '  </div>',
    // tip 3
    '<div class="tips-container">' +
      '  <h4>Zoom Out to See More on Your Screen</h4>' +
      '    <ul class="mb-5">' +
      '      <li><p class="mb-1">To see more on your screen: press <b>Ctrl and - (minus).</b>  Or press the <b>' +
      'Ctrl key and move your mouse roller ball.</b></p></li>' +
      '      <li><p class="mb-1">By zooming out you will see more content, columns and rows on the page.</p></li>' +
      '      <li><p class="mb-1">To restore to regular zoom: press Ctrl and 0 (zero)</p></li>' +
      '    </ul>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">To change ourselves effectively, we first had to change our perceptions.</h6>' +
      '    <p class="quote-author text-gray">-  Stephen R. Covey</p>' +
      '  </div>' +
      '</div>',
    // tip 4
    '<h4>Open Multiple Tabs for Multiple Views</h4>' +
      '  <ul class="mb-5">' +
      '    <li>' +
      '      <p class="mb-1">To work on more than one Patient, Task etc at a time:</p>' +
      '      <ul>' +
      '        <li><p class="mb-1"><b>Right click on the browser tab</b> at the top of the screen.</p></li>' +
      '        <li><p class="mb-1">Select <b>Duplicate</b></p></li>' +
      '        <li><p class="mb-1">In the new tab, search for the new Patient, Task etc you want to work on</p></li>' +
      '      </ul>' +
      '    </li>' +
      '  </ul>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">Sow a thought, reap an action; sow an action, reap a habit; sow a habit,' +
      'reap a character; sow a character, reap a destiny.</h6>' +
      '    <p class="quote-author text-gray">-  Stephen R. Covey</p>' +
      '  </div>',
    // tip 5
    '<h4>Open Multiple Tabs for Multiple Views</h4>' +
      '  <ul class="mb-5">' +
      '    <li>' +
      '      <p class="mb-1">To work on more than one Patient, Task etc at a time:</p>' +
      '      <ul>' +
      '        <li><p class="mb-1"><b>Right click on the browser tab</b> at the top of the screen.</p></li>' +
      '        <li><p class="mb-1">Select <b>Duplicate</b></p></li>' +
      '      </ul>' +
      '    </li>' +
      '  </ul>',
    // tip 6
    '  <h2>See Everyone’s Inbox</h2>' +
      '  <ul class="mb-5">' +
      '    <li>' +
      '      <p class="mb-1">To see someone else’s Inbox of Tasks:</p>' +
      '      <ul>' +
      '        <li><p class="mb-1"><b>Inbox</b> > in the <b>Owner column, clear the Owner name in the search field</b></p></li>' +
      '        <li><p class="mb-1"><b>All Tasks belonging to all Owners will now appear</b></p></li>' +
      '      </ul>' +
      '    </li>' +
      '    <li><p class="mb-1">If you’re an Admin, you can see all Facilities. If you’re Staff, ' +
      'you can only see your Facility’s Tasks.</p></li>' +
      '  </ul>',
    // tip 7
    '  <h2>Bulk update of Workflow statuses</h2> ' +
      '  <p>With one click you can update the statuses of multiple Workflows, instead of clicking "Done" on each Task.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to your <b>Workflows screen</b>.</p></li>' +
      '    <li><p class="mb-1">In the <b>"Bulk update"</b> column select the patient\'s whose Workflows you want to update.' +
      ' (Or check the box at the top of the column to select all visible patients.)</p></li>' +
      '    <li><p class="mb-1">Click the <b>down arrow in "Bulk update" and choose the status</b> you want to update to.</p></li>' +
      '    <li><p class="mb-1">You\'re done!</p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip7.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">"You miss 100 percent of the shots you don’t take."</h6>' +
      '    <p class="quote-author text-gray">- Wayne Gretzky</p>' +
      '  </div>',
    // tip 8
    '  <h2>Workflows: filter for Workflows that contain Tasks assigned to you.</h2> ' +
      '  <p>This way you only see the Workflows that are relevant to you.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to your <b>Workflows screen</b>.</p></li>' +
      '    <li><p class="mb-1">Check the box <b>"Only show Workflows with Tasks assigned to me"</b></p></li>' +
      '    <li><p class="mb-1">The dropdown of available Workflows will update to those that are relevant to you.</p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip8.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">Believe you can and you’re halfway there.</h6>' +
      '    <p class="quote-author text-gray">- Theodore Roosevelt</p>' +
      '  </div>',
    // tip 9
    '  <h2>Inbox: filter by Facility.</h2> ' +
      '  <p>If you work more than one Facility, you can filter your Inbox per Facility.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to your <b>Task Inbox screen</b>.</p></li>' +
      '    <li><p class="mb-1">Click <b>"Choose Facility"</b> and select the Facility(s) you want.</p></li>' +
      '    <li><p class="mb-1">Your Inbox will be filtered for just that Facility.</p> <p>(FYI: click on any Patient Name to ' +
      'see which Facility they’re in.)</p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip9.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">Motivation is what gets you started. Habit is what keeps you going.</h6>' +
      '    <p class="quote-author text-gray">- Jim Rohn</p>' +
      '  </div>',
    // tip 10
    '  <h2>Use the "Not needed" status for Tasks where no action is needed (instead of "Done").</h2>' +
      '  <p>They will still be counted as a completed Task on the Dashboard.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to your <b>Task Inbox or Workflows screen.</b>.</p></li>' +
      '    <li><p class="mb-1">Click any Task status, and select <b>"Not needed"</b> (light green).</p></li>' +
      '    <li><p class="mb-1">The next time you open your Inbox, that Task will be hidden by the Task Status' +
      '           filter (which you can adjust).  This Task will also be considered complete when calculating' +
      '            the Dashboard numbers.</p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip10.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">' +
      '       Shoot for the moon. Even if you miss, you’ll land among the stars.</h6>' +
      '    <p class="quote-author text-gray">- Les Brown</p>' +
      '  </div>',
    // tip 11
    '  <h2>Filter for Workflows that are in progress, and hide completed workflows.</h2>' +
      '  <p>This way you only see the Workflows that you’re still busy with.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to your <b>Workflows screen.</b>.</p></li>' +
      '    <li><p class="mb-1">By default the <b>Status column will be filtered</b> to only show Workflows that ' +
      '           contain at least one "Working" or "Stuck" Task.</p></li>' +
      '    <li><p class="mb-1">To see Workflows where all the Tasks are complete, select "Done" in the Status filter.</p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip11.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">The trouble with not having a goal is that you can spend your ' +
      '         life running up and down the field and never score.</h6>' +
      '    <p class="quote-author text-gray">- Bill Copeland</p>' +
      '  </div>',
    // tip 12
    '  <h2>When you search the AR Aging, your search criteria will be remembered even if you leave the page.</h2>' +
      '  <p>So that  you can easily return to the balances you were working on.</p>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to the <b>AR Aging screen.</b>.</p></li>' +
      '    <li><p class="mb-1"><b>Enter search criteria</b> to filter for balances.</p></li>' +
      '    <li><p class="mb-1">When you navigate away and then return to the AR Aging page, ' +
      '           <b>your search criteria will be remembered.</b></p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip12.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">A goal is not always meant to be reached; it often serves simply' +
      '            as something to aim at.</h6>' +
      '    <p class="quote-author text-gray">- Bruce Lee</p>' +
      '  </div>',
    // tip 13
    '  <h2>The Administrator (NHA) role can access only their facilities, but will not be assigned Tasks relating to Billers/BOMs.</h2>' +
      '  <ol class="mb-5">' +
      '    <li><p class="mb-1">Go to the <b>Users screen.</b>.</p></li>' +
      '    <li><p class="mb-1"><b>Add or Edit a User</b></p></li>' +
      '    <li><p class="mb-1">Under <b>Company Role > Administrator (NHA) select their facilities.</b></p></li>' +
      '  </ol> <p class="mb-1">' +
      '  <p class="mb-5"><img class="w-100" src="../../../../assets/images/tip13.png" alt=""></p>' +
      '  <div class="tips-quote-block">' +
      '    <h6 class="mb-0 text-center text-gray">' +
      'The great danger for most of us lies not in setting our aim too high and falling short; ' +
      'but in setting our aim too low, and achieving' +
      ' our mark.</h6>' +
      '    <p class="quote-author text-gray">- Michelangelo</p>' +
      '  </div>',
  ];
  getTip(): string {
    const index = this.getRandomInt(this.tips.length);
    return this.tips[index];
  }
  getRandomInt(max) {
    return Math.floor(Math.random() * Math.floor(max));
  }
}
