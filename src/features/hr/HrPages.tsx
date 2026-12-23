import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function PriestsPage() {
  return (
    <GenericEntityPage
      title="Priests & Archakars"
      subtitle="Configurable priest profiles, shifts, assigned shrines, and remuneration records."
      breadcrumbGroup="Human Resources"
      table={db.priests}
      prefix="PRI"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Priest Name' },
        { accessorKey: 'mobile', header: 'Mobile' },
        { accessorKey: 'languages', header: 'Languages' },
        { accessorKey: 'shiftTime', header: 'Shift' },
        { accessorKey: 'remuneration', header: 'Remuneration', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'mobile', label: 'Mobile' },
        { name: 'languages', label: 'Languages', defaultValue: 'Tamil, Sanskrit' },
        { name: 'shiftTime', label: 'Shift Time', defaultValue: '05:30 - 13:00' },
        { name: 'remuneration', label: 'Monthly Remuneration (₹)', type: 'number', defaultValue: 25000 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'On Leave', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function EmployeesPage() {
  return (
    <GenericEntityPage
      title="Employees"
      subtitle="Temple staff directory across administration, kitchen, shop, and maintenance."
      breadcrumbGroup="Human Resources"
      table={db.employees}
      prefix="EMP"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'designation', header: 'Designation' },
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'shift', header: 'Shift' },
        { accessorKey: 'salary', header: 'Salary', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Employee Name', required: true },
        { name: 'designation', label: 'Designation', required: true },
        { name: 'department', label: 'Department', type: 'select', options: ['Administration', 'Accounts', 'Booking Counter', 'Kitchen', 'Prasadam', 'Temple Shop', 'Maintenance', 'Sanitation', 'Facilities', 'Inventory'], required: true },
        { name: 'mobile', label: 'Mobile' },
        { name: 'shift', label: 'Shift', type: 'select', options: ['Morning', 'Evening', 'General', 'Rotating'], defaultValue: 'General' },
        { name: 'salary', label: 'Monthly Salary (₹)', type: 'number', defaultValue: 18000 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'On Leave', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function AttendancePage() {
  return (
    <GenericEntityPage
      title="Attendance"
      subtitle="Daily shift check-in, check-out, and working hours."
      breadcrumbGroup="Human Resources"
      table={db.attendanceRecords}
      prefix="ATT"
      columns={[
        { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'employeeName', header: 'Employee' },
        { accessorKey: 'shift', header: 'Shift' },
        { accessorKey: 'checkIn', header: 'In' },
        { accessorKey: 'checkOut', header: 'Out' },
        { accessorKey: 'workingHours', header: 'Hours' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'employeeName', label: 'Employee Name', required: true },
        { name: 'date', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'shift', label: 'Shift', defaultValue: 'General' },
        { name: 'checkIn', label: 'Check-In', type: 'time', defaultValue: '09:00' },
        { name: 'checkOut', label: 'Check-Out', type: 'time', defaultValue: '17:30' },
        { name: 'workingHours', label: 'Working Hours', type: 'number', defaultValue: 8 },
        { name: 'status', label: 'Status', type: 'select', options: ['Present', 'Absent', 'Late', 'Half Day', 'Approved Leave', 'Holiday'], defaultValue: 'Present' },
      ]}
    />
  );
}

export function LeaveManagementPage() {
  return (
    <GenericEntityPage
      title="Leave Management"
      subtitle="Employee leave requests and approvals."
      breadcrumbGroup="Human Resources"
      table={db.leaveRecords}
      prefix="LV"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'employeeName', header: 'Employee' },
        { accessorKey: 'leaveType', header: 'Type' },
        { accessorKey: 'fromDate', header: 'From', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'toDate', header: 'To', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'days', header: 'Days' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'employeeName', label: 'Employee Name', required: true },
        { name: 'leaveType', label: 'Leave Type', type: 'select', options: ['Casual', 'Sick', 'Festival', 'Earned', 'Unpaid'], defaultValue: 'Casual' },
        { name: 'fromDate', label: 'From Date', type: 'date', defaultValue: todayISO() },
        { name: 'toDate', label: 'To Date', type: 'date', defaultValue: todayISO() },
        { name: 'days', label: 'Days', type: 'number', defaultValue: 1 },
        { name: 'reason', label: 'Reason', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'], defaultValue: 'Pending' },
      ]}
    />
  );
}

export function PayrollPage() {
  return (
    <GenericEntityPage
      title="Payroll Records"
      subtitle="Demonstration payslip records only — no actual salary disbursement or statutory filing claims."
      breadcrumbGroup="Human Resources"
      table={db.payrollRecords}
      prefix="PAY"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'employeeName', header: 'Employee' },
        { accessorKey: 'month', header: 'Month' },
        { accessorKey: 'baseSalary', header: 'Base', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'allowances', header: 'Allowances', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'deductions', header: 'Deductions', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'netPay', header: 'Net Pay', cell: ({ getValue }) => <span className="font-bold tabular-nums">{formatINR(Number(getValue()))}</span> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'employeeName', label: 'Employee Name', required: true },
        { name: 'month', label: 'Payroll Month', required: true },
        { name: 'baseSalary', label: 'Base Salary (₹)', type: 'number', required: true },
        { name: 'allowances', label: 'Allowances (₹)', type: 'number', defaultValue: 0 },
        { name: 'deductions', label: 'Deductions (₹)', type: 'number', defaultValue: 0 },
        { name: 'netPay', label: 'Net Pay (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Reviewed', 'Paid'], defaultValue: 'Draft' },
      ]}
    />
  );
}

export function VolunteersPage() {
  return (
    <GenericEntityPage
      title="Volunteers"
      subtitle="Festival, Annadanam, and devotee assistance volunteer register."
      breadcrumbGroup="Human Resources"
      table={db.volunteers}
      prefix="VOL"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Volunteer Name' },
        { accessorKey: 'mobile', header: 'Mobile' },
        { accessorKey: 'skills', header: 'Skills' },
        { accessorKey: 'preferredActivity', header: 'Activity' },
        { accessorKey: 'totalHours', header: 'Hours' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Volunteer Name', required: true },
        { name: 'mobile', label: 'Mobile', required: true },
        { name: 'skills', label: 'Skills' },
        { name: 'preferredActivity', label: 'Preferred Activity', defaultValue: 'Annadanam Support' },
        { name: 'availableDays', label: 'Available Days', defaultValue: 'Weekends' },
        { name: 'totalHours', label: 'Approved Hours', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function TasksPage() {
  return (
    <GenericEntityPage
      title="Tasks"
      subtitle="Operational action items across temple departments."
      breadcrumbGroup="Human Resources"
      table={db.tasks}
      prefix="TSK"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'title', header: 'Task' },
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'assignedTo', header: 'Assigned To' },
        { accessorKey: 'dueDate', header: 'Due', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'priority', header: 'Priority', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'title', label: 'Task Title', required: true },
        { name: 'department', label: 'Department', required: true },
        { name: 'assignedTo', label: 'Assigned To' },
        { name: 'dueDate', label: 'Due Date', type: 'date', defaultValue: todayISO() },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High'], defaultValue: 'Medium' },
        { name: 'status', label: 'Status', type: 'select', options: ['Todo', 'In Progress', 'Done'], defaultValue: 'Todo' },
      ]}
    />
  );
}
