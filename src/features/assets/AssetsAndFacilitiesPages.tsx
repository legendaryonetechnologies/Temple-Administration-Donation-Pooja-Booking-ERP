import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function AssetRegisterPage() {
  return (
    <GenericEntityPage
      title="Asset Register"
      subtitle="Structured temple asset register (synthetic demonstration records)."
      breadcrumbGroup="Temple Assets"
      table={db.assets}
      prefix="AST"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Asset Name' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'acquisitionValue', header: 'Value', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'location', header: 'Location' },
        { accessorKey: 'condition', header: 'Condition', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Asset Name', required: true },
        { name: 'category', label: 'Category', required: true },
        { name: 'acquisitionDate', label: 'Acquisition Date', type: 'date', defaultValue: todayISO() },
        { name: 'acquisitionValue', label: 'Acquisition Value (₹)', type: 'number', defaultValue: 0 },
        { name: 'location', label: 'Location' },
        { name: 'custodian', label: 'Custodian' },
        { name: 'condition', label: 'Condition', type: 'select', options: ['Excellent', 'Good', 'Fair', 'Needs Repair'], defaultValue: 'Good' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Under Maintenance', 'Disposed'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function JewelleryRegisterPage({ title = 'Jewellery & Valuable Asset Register' }: { title?: string }) {
  return (
    <GenericEntityPage
      title={title}
      subtitle="Fictional demonstration register. No real vault locations or security details are stored."
      breadcrumbGroup="Temple Assets"
      table={db.valuableAssets}
      prefix="VAL"
      columns={[
        { accessorKey: 'refNo', header: 'Internal Ref' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'description', header: 'Description' },
        { accessorKey: 'material', header: 'Material' },
        { accessorKey: 'recordedWeightGrams', header: 'Weight (g)' },
        { accessorKey: 'valuationRef', header: 'Demo Valuation', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'reviewStatus', header: 'Review', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'category', label: 'Category', type: 'select', options: ['Gold Jewellery', 'Silver Articles', 'Religious Ornaments', 'Crowns', 'Donation Valuables', 'Antique Articles'], required: true },
        { name: 'description', label: 'Description', required: true },
        { name: 'material', label: 'Material', required: true },
        { name: 'recordedWeightGrams', label: 'Weight (grams)', type: 'number', defaultValue: 0 },
        { name: 'valuationRef', label: 'Valuation Reference (₹)', type: 'number', defaultValue: 0 },
        { name: 'custodialRole', label: 'Custodial Role', defaultValue: 'Chief Custodian Role (Demo)' },
        { name: 'reviewStatus', label: 'Review Status', type: 'select', options: ['Verified', 'Pending Review', 'Discrepancy Reported'], defaultValue: 'Pending Review' },
      ]}
    />
  );
}

export function PropertiesPage() {
  return (
    <GenericEntityPage
      title="Property Management"
      subtitle="Land, commercial buildings, shops, and community halls (Demo references only)."
      breadcrumbGroup="Temple Assets"
      table={db.properties}
      prefix="PRP"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Property Name' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'district', header: 'District' },
        { accessorKey: 'area', header: 'Area' },
        { accessorKey: 'areaUnit', header: 'Unit' },
        { accessorKey: 'occupancyStatus', header: 'Occupancy', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Property Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Land', 'Agricultural Land', 'Commercial Building', 'Residential Property', 'Shops', 'Marriage Hall', 'Community Hall'], required: true },
        { name: 'address', label: 'Address' },
        { name: 'district', label: 'District', defaultValue: 'Erode' },
        { name: 'area', label: 'Area', type: 'number', defaultValue: 1000 },
        { name: 'areaUnit', label: 'Unit', type: 'select', options: ['Sq.Ft', 'Cents', 'Acres', 'Grounds'], defaultValue: 'Sq.Ft' },
        { name: 'occupancyStatus', label: 'Occupancy', type: 'select', options: ['Occupied', 'Vacant', 'Leased', 'Self Use'], defaultValue: 'Vacant' },
      ]}
    />
  );
}

export function RentalAgreementsPage() {
  return (
    <GenericEntityPage
      title="Rental Agreements"
      subtitle="Security deposits are tracked separately from earned monthly rental income."
      breadcrumbGroup="Temple Assets"
      table={db.leaseAgreements}
      prefix="LEA"
      columns={[
        { accessorKey: 'refNo', header: 'Agreement' },
        { accessorKey: 'propertyName', header: 'Property' },
        { accessorKey: 'tenantName', header: 'Tenant' },
        { accessorKey: 'monthlyRent', header: 'Monthly Rent', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'securityDeposit', header: 'Deposit', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'outstandingRent', header: 'Outstanding', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'endDate', header: 'End Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'propertyName', label: 'Property Name', required: true },
        { name: 'tenantName', label: 'Tenant Name', required: true },
        { name: 'tenantMobile', label: 'Tenant Mobile' },
        { name: 'startDate', label: 'Start Date', type: 'date', defaultValue: todayISO() },
        { name: 'endDate', label: 'End Date', type: 'date', defaultValue: todayISO() },
        { name: 'monthlyRent', label: 'Monthly Rent (₹)', type: 'number', required: true },
        { name: 'securityDeposit', label: 'Security Deposit (₹)', type: 'number', defaultValue: 0 },
        { name: 'outstandingRent', label: 'Outstanding Rent (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Expiring Soon', 'Expired', 'Terminated'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function RentalCollectionsPage() {
  return (
    <GenericEntityPage
      title="Rental Collections"
      subtitle="Recorded lease payments tied to property rental agreements."
      breadcrumbGroup="Temple Assets"
      table={db.rentalPayments}
      prefix="RP"
      columns={[
        { accessorKey: 'refNo', header: 'Receipt' },
        { accessorKey: 'propertyName', header: 'Property' },
        { accessorKey: 'tenantName', header: 'Tenant' },
        { accessorKey: 'forMonth', header: 'For Month' },
        { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'paymentMethod', header: 'Method' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'propertyName', label: 'Property Name', required: true },
        { name: 'tenantName', label: 'Tenant Name', required: true },
        { name: 'forMonth', label: 'For Month', required: true },
        { name: 'paymentDate', label: 'Payment Date', type: 'date', defaultValue: todayISO() },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'paymentMethod', label: 'Payment Method', type: 'select', options: ['NEFT', 'UPI', 'Cheque', 'Cash'], defaultValue: 'NEFT' },
        { name: 'status', label: 'Status', type: 'select', options: ['Confirmed', 'Pending', 'Reversed'], defaultValue: 'Confirmed' },
      ]}
    />
  );
}

export function AccommodationRoomsPage() {
  return (
    <GenericEntityPage
      title="Accommodation Rooms"
      subtitle="Guest house rooms, capacity, tariffs, availability, and housekeeping status."
      breadcrumbGroup="Facility Management"
      table={db.rooms}
      prefix="RM"
      columns={[
        { accessorKey: 'roomNumber', header: 'Room #' },
        { accessorKey: 'building', header: 'Building' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'capacity', header: 'Capacity' },
        { accessorKey: 'tariffPerNight', header: 'Tariff / Night', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'availability', header: 'Availability', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        { accessorKey: 'cleaningStatus', header: 'Housekeeping', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'roomNumber', label: 'Room Number', required: true },
        { name: 'building', label: 'Building', defaultValue: 'Yatri Nivas Block A' },
        { name: 'category', label: 'Category', type: 'select', options: ['Standard Room', 'Family Room', 'Dormitory', 'AC Room', 'Non-AC Room', 'Temple Guest Room'], defaultValue: 'Standard Room' },
        { name: 'capacity', label: 'Capacity', type: 'number', defaultValue: 2 },
        { name: 'tariffPerNight', label: 'Tariff / Night (₹)', type: 'number', defaultValue: 800 },
        { name: 'availability', label: 'Availability', type: 'select', options: ['Available', 'Occupied', 'Reserved', 'Maintenance'], defaultValue: 'Available' },
        { name: 'cleaningStatus', label: 'Housekeeping', type: 'select', options: ['Clean', 'Dirty', 'In Progress'], defaultValue: 'Clean' },
      ]}
    />
  );
}

export function RoomReservationsPage() {
  return (
    <GenericEntityPage
      title="Room Reservations"
      subtitle="Devotee accommodation bookings, check-in, check-out, and tariffs."
      breadcrumbGroup="Facility Management"
      table={db.roomReservations}
      prefix="RR"
      columns={[
        { accessorKey: 'refNo', header: 'Reservation' },
        { accessorKey: 'roomNumber', header: 'Room #' },
        { accessorKey: 'devoteeName', header: 'Devotee' },
        { accessorKey: 'checkIn', header: 'Check-In', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'checkOut', header: 'Check-Out', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'totalAmount', header: 'Total', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'roomNumber', label: 'Room Number', required: true },
        { name: 'devoteeName', label: 'Devotee Name', required: true },
        { name: 'checkIn', label: 'Check-In Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'checkOut', label: 'Check-Out Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'guests', label: 'Guests', type: 'number', defaultValue: 2 },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', defaultValue: 800 },
        { name: 'status', label: 'Status', type: 'select', options: ['Reserved', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'], defaultValue: 'Reserved' },
      ]}
    />
  );
}

export function FacilityBookingsPage({ title = 'Marriage Hall & Mandapam Booking' }: { title?: string }) {
  return (
    <GenericEntityPage
      title={title}
      subtitle="Reservations with setup and cleaning buffers."
      breadcrumbGroup="Facility Management"
      table={db.facilityBookings}
      prefix="FB"
      columns={[
        { accessorKey: 'refNo', header: 'Booking ID' },
        { accessorKey: 'facilityName', header: 'Hall / Mandapam' },
        { accessorKey: 'customerName', header: 'Customer' },
        { accessorKey: 'eventType', header: 'Event' },
        { accessorKey: 'bookingDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'totalAmount', header: 'Total Fee', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'facilityName', label: 'Facility Name', required: true },
        { name: 'customerName', label: 'Customer / Devotee', required: true },
        { name: 'eventType', label: 'Event Type', defaultValue: 'Marriage' },
        { name: 'bookingDate', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'startTime', label: 'Start Time', type: 'time', defaultValue: '06:00' },
        { name: 'endTime', label: 'End Time', type: 'time', defaultValue: '18:00' },
        { name: 'totalAmount', label: 'Total Fee (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Enquiry', 'Confirmed', 'Completed', 'Cancelled'], defaultValue: 'Confirmed' },
      ]}
    />
  );
}

export function MaintenancePage() {
  return (
    <GenericEntityPage
      title="Facility & Asset Maintenance"
      subtitle="Preventive and corrective maintenance requests."
      breadcrumbGroup="Facility Management"
      table={db.maintenanceRequests}
      prefix="MNT"
      columns={[
        { accessorKey: 'refNo', header: 'Ticket' },
        { accessorKey: 'targetName', header: 'Asset / Facility' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'priority', header: 'Priority', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        { accessorKey: 'assignedTo', header: 'Assigned To' },
        { accessorKey: 'estimatedCost', header: 'Est. Cost', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'targetName', label: 'Asset / Facility Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Electrical', 'Plumbing', 'Building Maintenance', 'Cleaning', 'Painting', 'Water Supply', 'Kitchen Equipment', 'Sound System'], required: true },
        { name: 'issueDescription', label: 'Issue Description', type: 'textarea', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Urgent'], defaultValue: 'Medium' },
        { name: 'assignedTo', label: 'Assigned To' },
        { name: 'estimatedCost', label: 'Estimated Cost (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Reported', 'Assigned', 'In Progress', 'Waiting for Materials', 'Under Review', 'Completed', 'Cancelled'], defaultValue: 'Reported' },
      ]}
    />
  );
}
