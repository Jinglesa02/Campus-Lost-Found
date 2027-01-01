export const CUSTOM_LOCATION_OPTION = 'Custom Location';

export const CAMPUS_OPTIONS = ['Main Campus', 'North Campus'] as const;

export const SPECIFIC_LOCATIONS_BY_CAMPUS: Record<string, readonly string[]> = {
  'Main Campus': [
    'Central Library',
    'CSE Department',
    'ECE Department',
    'Mechanical Department',
    'Civil Department',
    'Engineering Block A',
    'Classroom',
    'Laboratory',
    'Seminar Hall',
    'Auditorium',
    'Canteen / Cafeteria',
    'Student Union',
    'Admin Block',
    'Sports Complex / Playground',
    'Parking Area',
    'Hostel',
    'Main Entrance / Gate',
    CUSTOM_LOCATION_OPTION,
  ],
  'North Campus': [
    'Science Center',
    'Library',
    'Classroom',
    'Laboratory',
    'Seminar Hall',
    'Canteen / Cafeteria',
    'Hostel Block C',
    'Hostel',
    'Parking Area',
    'Playground',
    'Main Entrance / Gate',
    CUSTOM_LOCATION_OPTION,
  ],
};

export const LOCATION_DETAIL_SUGGESTIONS: Record<string, readonly string[]> = {
  'Central Library': [
    'Ground Floor Reading Room',
    '2nd Floor Quiet Zone',
    'Printing Desk',
    'Main Entrance',
  ],
  'Engineering Block A': ['Room A-104', 'Room A-212', 'CS Lab 3', 'Corridor Lockers'],
  'CSE Department': ['First floor', 'Second floor, Room 204', 'CS Lab 1', 'Department Corridor'],
  'ECE Department': ['First floor Lab', 'Room 108', 'Faculty Cabin Corridor'],
  'Student Union': ['Cafeteria Seating', 'Study Lounge', 'Auditorium Lobby', 'Outdoor Courtyard'],
  'Science Center': ['Chemistry Lab 2', 'Lecture Hall S1', 'Atrium Cafe'],
  'Hostel Block C': ['Common Room', 'Laundry Area', 'Bicycle Stand'],
  'Canteen / Cafeteria': ['Indoor Seating', 'Outside Counter', 'Water Dispenser Area'],
  'Parking Area': ['Two-wheeler Parking', 'Four-wheeler Parking', 'Near Security Gate'],
  'Seminar Hall': ['Front Row', 'Back Row', 'Lobby / Entrance'],
};

export function resolveLocationFields(input: {
  campus: string;
  building: string;
  customLocation?: string;
  area?: string;
  locationDetails?: string;
}): {
  campus: string;
  specificLocation: string;
  locationDetails: string;
  locationBreadcrumb: string;
} {
  const campus = input.campus.trim();
  const specificLocation =
    input.building === CUSTOM_LOCATION_OPTION
      ? (input.customLocation?.trim() || 'Custom Location')
      : input.building.trim();
  const locationDetails = (input.locationDetails ?? input.area ?? '').trim();

  const parts = [campus, specificLocation];
  if (locationDetails) {
    parts.push(locationDetails);
  }

  return {
    campus,
    specificLocation,
    locationDetails,
    locationBreadcrumb: parts.join(' / '),
  };
}
