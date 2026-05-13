const Sequencer = require('@jest/test-sequencer').default;
const path = require('path');

class TestSequencer extends Sequencer {
  /**
  * Sort test to determine order of execution
  * Sorting is applied after sharding
  * In order to execute test in non-parallel manner use CLI flag(--runInBand).
  * CLI CMD yarn jest --testSequencer="./src/__test__/testSequencer.js" --runInBand
  */
  sort(tests) {
    const orderPath = [
      path.join(process.cwd(), 'src/__test__/config.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/auth/auth.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/event/event.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/organizerStaff/staff.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/profile/profile.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/event/customerEvents.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/search/search.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/customerFavourite/favourite.test.js'),
      // path.join(process.cwd(), 'src/__test__/module/v1/customercard/customerCard.test.js')
      path.join(process.cwd(), 'src/__test__/module/v1/customerBookings/bookings.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/scanner/scanner.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/organizer/customerOrganizer.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/notification/notification.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/admin/auth/admin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/admin/events/events.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/admin/organizer/organizer.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/admin/customer/customer.test.js'),
      path.join(process.cwd(), 'src/__test__/module/v1/admin/content/content.test.js')
    ];

    console.log('Inside testSequencer');
    console.log(orderPath);
    return tests.sort((testA, testB) => {
      const indexA = orderPath.indexOf(testA.path);
      const indexB = orderPath.indexOf(testB.path);
      if (indexA === indexB) return 0; // do not swap when tests both not specify in order.
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA < indexB ? -1 : 1;
    })
  }
}

module.exports = TestSequencer;