// Interactive sitemap for the Visa Commercial Solutions Hub page: a zoomable map plus a list view.
(function () {
  var mount = document.getElementById('vcs-sitemap');
  if (!mount) return;

  // Pages from the VCS Hub IA map. p = parent id, r = roles with access, d = page description, f = key features,
  // sub = label under a category name in place of its page count.
  var DATA =
[
{"id": 0, "p": null, "t": "Login", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Log in to Visa Commercial Solutions, so you can manage your business at every level. Help your business pay and get paid more efficiently, in store and online, domestically and internationally. Transfer funds more easily as a business owner and streamline spending. • Banks can provide payments as a service.", "f": ["Via SSO/Direct", "SRP (for new users only)"]},
{"id": 3, "p": 0, "t": "Home", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Monitor your business payment activity and review surface-level insights.", "f": ["Flexible, user-tailored control center", "Payment status module", "Unpaid vendor module", "Payments expiring module", "Quick actions module"]},
{"id": 4, "p": 0, "t": "QuickBooks login", "type": "page", "r": ["corporate-user", "corporate-manager"], "d": "Log in to your QuickBooks account.", "f": ["Sign in to your QuickBooks account using the email, user ID, or phone number associated with it.", "Sign in to your QuickBooks account with your Google account.", "Sign in to your QuickBooks account with another method.", "Review Terms and Privacy Statement."]},
{"id": 2, "p": 3, "t": "Favorites", "type": "category", "sub": "Navigation feature", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "f": ["New category added Q1, 2026"]},
{"id": 101, "p": 3, "t": "Buyers", "type": "category", "r": ["corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 48, "p": 101, "t": "Buyer configurations", "type": "page", "r": ["visa-admin"], "f": ["Formerly known as Acquirer Package Configuration"]},
{"id": 67, "p": 101, "t": "Buyer detail", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review or edit details for this buyer.", "f": ["Review and edit:", "Buyer details", "Buyer information", "Buyer features", "Payment configurations", "Account management settings", "File configurations", "Funding account setup", "Single-use account configurations"]},
{"id": 85, "p": 67, "t": "Edit buyer", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Enter the name or ID number for this buyer and their bank.", "f": ["Edit:", "Step 1: Buyer details", "Step 2: Buyer information", "Step 3: Buyer features", "Step 4: Payment configurations", "Step 5: Account management settings", "Step 6: File configurations", "Step 7: Funding account setup", "Step 8: Single-use account configurations"]},
{"id": 29, "p": 101, "t": "Buyers", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage details or payment configuration templates for all buyers.", "f": ["Manage buyers", "Review and edit details", "Manage buyer templates", "Review and edit details"]},
{"id": 68, "p": 29, "t": "Template details", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review or edit details for this template below.", "f": ["Review and edit:", "Template information", "Buyer contact and billing information", "Buyer features", "Customized payment configurations", "Customized file configurations"]},
{"id": 86, "p": 68, "t": "Edit template", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Enter a name and description for the new template.", "f": ["Step 1: Template info", "Step 2: Buyer info", "Step 3: Buyer features", "Step 4: Payment configurations", "Step 5: File configurations", "Step 6: Review"]},
{"id": 69, "p": 29, "t": "Create new template", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Provide a name and description for the new template.", "f": ["Step 1: Template info", "Step 2: Buyer info", "Step 3: Buyer features", "Step 4: Payment configurations", "Step 5: File configurations", "Step 6: Review"]},
{"id": 102, "p": 3, "t": "Cards", "type": "category", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 21, "p": 102, "t": "Active card", "type": "page", "r": ["corporate-user", "corporate-manager", "issuer-admin", "visa-admin"]},
{"id": 45, "p": 102, "t": "Cards", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage your existing cards or add a new one."},
{"id": 103, "p": 3, "t": "Companies", "type": "category", "r": ["corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 23, "p": 103, "t": "Company insights", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 30, "p": 103, "t": "Companies", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage existing companies or enroll company.", "f": ["Review tables for company portfolio (enrolled in VCS or deactivated their VCS enrollment) and registered companies (in Visa system, never enrolled in VCS).", "Enroll a registered company.", "Review enrolled company details.", "Sort column data ascending or descending: company name, ID, and enrollment status.", "Search by company name.", "Filter by enrollment status."]},
{"id": 70, "p": 30, "t": "Subscriptions", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage service subscription details.", "f": ["Overview or summary of service subscription statuses", "Download activity reports as CSV or Excel files", "Send activity reports by email", "Add new contacts for report recipients", "Subscription status definitions"]},
{"id": 71, "p": 30, "t": "Company details", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review company details below, make changes, or send communications.", "f": ["Review employee enrollment metrics", "Review, sort, or search employee roster", "Enroll new employee", "Review payment metrics", "Review or edit business details", "Review or edit subscriptions", "Review or edit administrator details", "Deactivate company"]},
{"id": 72, "p": 30, "t": "Enroll new company", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Enter your company's information below and make sure the data is correct.", "f": ["Step 1: Enter business details (company info and address)", "Step 2: Select product subscriptions", "Step 3: Enter administrator details", "Step 4: Review and submit", "Vertical wizard may not need to change to horizontal wizard even for H3 mixed nav"]},
{"id": 12, "p": 3, "t": "Data insights", "type": "category", "r": ["issuer-admin", "visa-admin"], "f": ["For issuer/bank admin only", "Commercial business pulse", "Issuer insights", "Issuer prospecting insights", "Supplier insights"], "note": "Previously labeled Commercial insights."},
{"id": 20, "p": 12, "t": "Overview", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 22, "p": 12, "t": "Business pulse", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 24, "p": 12, "t": "Portfolio insights", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 66, "p": 12, "t": "Small business insights", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 26, "p": 12, "t": "Revenue reports", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 50, "p": 12, "t": "Insights dashboard", "type": "page", "r": ["visa-admin"]},
{"id": 14, "p": 3, "t": "Fintech", "type": "category", "r": ["corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "f": ["Business partners", "BIN sponsors"]},
{"id": 44, "p": 14, "t": "BIN sponsors", "type": "page", "r": ["issuer-admin", "visa-admin"], "d": "Review bank identification number (BIN) sponsors or add a fintech as a delegate.", "f": ["Visa admin can add, remove, or edit delegate/fintech", "Visa admin in issuer context can connect delegate/fintech to issuer or complete configuration"]},
{"id": 83, "p": 44, "t": "Add delegate/fintech", "type": "series", "r": ["issuer-admin", "visa-admin"], "d": "Review bank identification number (BIN) sponsors or add a fintech as a delegate.", "f": ["Visa admin can add, remove, or edit delegate/fintech", "Visa admin in issuer context can connect delegate/fintech to issuer or complete configuration"]},
{"id": 19, "p": 14, "t": "Partner marketplace", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Explore and manage Visa commercial integrated partners or add a partner to the marketplace.", "f": ["Review enrolled business partners", "Filter results by region", "Visa admin:", "Adds new delegates/partners so issuers can access, connect, and offer them to companies", "Manage (edit/delete) partners", "Visa admin issuer context: connect (enroll) partner to issuer"]},
{"id": 84, "p": 19, "t": "Add delegate/partner", "type": "series", "r": ["visa-admin"], "d": "Explore and manage Visa commercial integrated partners or add a partner to the marketplace.", "f": ["Step 1: Business partner details", "Step 2: Business solution details, issuer marketplace details, company logo, preview", "Step 3: Billing details"]},
{"id": 81, "p": 19, "t": "Partner details", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review details about this business partner.", "f": ["Visa admin clicks \"Show details\" in business partner tile to view or edit details", "Add delegate billing info"]},
{"id": 82, "p": 19, "t": "Billing configuration", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review details about this business partner.", "f": ["Visa admin clicks \"Show details\" in business partner tile to view or edit details", "Add delegate billing info"]},
{"id": 104, "p": 3, "t": "Issuers", "type": "category", "r": ["corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 65, "p": 104, "t": "Issuer prospecting tool", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 34, "p": 104, "t": "Issuers", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage enrollment details for existing issuers, or enroll a new issuer.", "f": ["Enrollment", "Configuration", "All"]},
{"id": 54, "p": 34, "t": "Branding", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "What type of branding would you like to do?"},
{"id": 58, "p": 34, "t": "Issuer onboarding", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Provide the following details to create an account for this issuer.", "f": ["Step 1: General issuer details", "Step 2: Bundles", "Step 3: Branding", "Step 4: Review"]},
{"id": 63, "p": 104, "t": "BIN performance", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 13, "p": 3, "t": "Payments", "type": "category", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "f": ["Formerly known as Payables, Payables light, or Embedded payments.", "Payment status", "Make a payment", "Reconciliation", "Settlements", "Workflow approvals"]},
{"id": 16, "p": 13, "t": "Payment center", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review the status, details, and payment controls for existing invoice payments or create a new payment.", "f": ["Combined Payment center and Payment status", "Make a new payment.", "Search and filter table for existing payments made to suppliers.", "Toggle table data between payments and virtual cards.", "Review reconciliation status of existing payments.", "Edit payment controls.", "Export table.", "Open individual payment details."], "note": "Combined with Payment status."},
{"id": 18, "p": 13, "t": "Payments dashboard", "type": "page", "r": ["visa-admin"], "d": "Review payment volume (PV) data and trends generated by the Visa payables automation engine, including virtual cards from multiple sources.", "f": ["Visa admin access currently, additional users planned Payments dashboard reporting", "Review total payment volume or volume by month", "Filter data by currency, time period, region, issuer, and buyer Export and download chart as Excel, CSV, or PDF file.", "Track buyer, supplier, and pay activity totals", "Toggle data display between payment volume overview and top issuers for most recent rolling 12 months (RTM).", "Data populates with Power BI in the VCS hub environment"]},
{"id": 41, "p": 13, "t": "Payment status", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review the status, details, and payment controls for existing invoice payments or create a new payment.", "f": ["Combined Payment center and Payment status", "Make a new payment.", "Search and filter table for existing payments made to suppliers.", "Toggle table data between payments and virtual cards.", "Review reconciliation status of existing payments.", "Edit payment controls.", "Export table.", "Open individual payment details."], "note": "Combined with Payment center."},
{"id": 17, "p": 41, "t": "File mapper", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Build a template from your payment instruction file (PIF).", "f": ["Create file mapping template from payment instruction file"]},
{"id": 76, "p": 41, "t": "New payment", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Complete the following fields to initiate a new virtual card payment to send to your supplier. All fields are required unless marked as optional.", "f": ["Start a new virtual card payment for:", "Payment with invoice, manually enter payment details", "Payment with invoice, upload payment file using template", "Payment with no invoice"], "note": "Also opens from the Pay button in the header."},
{"id": 77, "p": 41, "t": "Payment details", "type": "dynamic", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review details for this invoice payment, adjust payment controls, or resend notifications to facilitate supplier payments.", "f": ["Returns to Payment status page", "Review payment and invoice details", "Search invoice details", "Edit payment controls", "Resend notifications", "Resend security questions", "Cancel payment", "Review settlements and authorization history"]},
{"id": 42, "p": 13, "t": "Reconciliation", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Reconcile payments at either the gross payment level or the invoice level.", "f": ["Search and filter table for payments with unreconciled amounts.", "Review reconciliation status of existing payments.", "Export table.", "Open individual payment details.", "Adjust reconciliation settings."]},
{"id": 79, "p": 42, "t": "Templates", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Create, export, or review a reconciliation template.", "f": ["Create a template including custom files and layout (sorting options)", "Review existing templates"]},
{"id": 87, "p": 79, "t": "New template", "type": "series", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Choose fields to display in your template.", "f": ["Choose template details", "Custom field selection", "Layout selection"]},
{"id": 88, "p": 79, "t": "Template details", "type": "dynamic", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Reconcile payments at either the gross payment level or the invoice level."},
{"id": 78, "p": 42, "t": "Payment advice details", "type": "dynamic", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Reconcile payments at either the gross payment level or the invoice level.", "f": ["Reconciliation form appears on the details page for each Payment advice", "Select reconciliation type: Reconcile the gross (total sum) payment or invoice", "Select settlements (matched or unmatched", "Send reconciliation file"]},
{"id": 40, "p": 13, "t": "Settlements", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review or download settlement data for authorized transactions with suppliers.", "f": ["Search and filter table for payments with settled amounts.", "Review reconciliation and settlement statuses of existing payments.", "Download settlement file."]},
{"id": 75, "p": 40, "t": "Ad hoc file", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Choose your file format and data source to start a new reconciliation file for the selected billing period."},
{"id": 43, "p": 13, "t": "Workflow approvals", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Manage approvals for payments and virtual cards.", "f": ["Approval requests", "Workflows"]},
{"id": 80, "p": 43, "t": "Approval request", "type": "page", "r": ["corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "f": ["Request details: company name, amount, account number, workflow type, date, workflow type, name of requestor, status", "Approver details (3): name, status, date", "Reject or approve"]},
{"id": 100, "p": 3, "t": "Suppliers", "type": "category", "r": ["corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 55, "p": 100, "t": "Supplier benchmarking", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 56, "p": 100, "t": "Supplier data report", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 57, "p": 100, "t": "Supplier prospecting", "type": "page", "r": ["issuer-admin", "visa-admin"]},
{"id": 51, "p": 100, "t": "Supplier compliance", "type": "page", "r": ["visa-admin"], "f": ["Formerly known as Merchant Compliance Management"]},
{"id": 52, "p": 100, "t": "Supplier verification", "type": "page", "r": ["visa-admin"], "f": ["Formerly known as Verified Merchant"], "note": "Previously labeled Merchant exclusion."},
{"id": 35, "p": 100, "t": "Suppliers", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review details for your existing suppliers or add a new one.", "f": ["Supplier names, IDs, types, status, address, email, account type", "Add supplier button", "Send security questions", "Download/filter data"]},
{"id": 39, "p": 35, "t": "STP suppliers", "type": "dynamic", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review your straight-through processing (STP) suppliers or add one.", "f": ["Add and review STP suppliers", "Add STP supplier button", "Bulk upload", "Export and filter data", "STP supplier names, IDs, address, processor, merchant ID, status"]},
{"id": 105, "p": 3, "t": "Users", "type": "category", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"]},
{"id": 37, "p": 105, "t": "Users", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Manage existing users or assign new roles.", "f": ["Review existing users", "Review pending users", "Add new user", "Search and filter users", "\"All users\" instead of \"User search\" for company admin"]},
{"id": 62, "p": 37, "t": "Roles", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review all user activity and export data as a CSV file."},
{"id": 61, "p": 37, "t": "User activity", "type": "page", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "d": "Review all user activity and export data as a CSV file."},
{"id": 59, "p": 37, "t": "User statistics", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Track user data, including active, pending, and deactivated users."},
{"id": 60, "p": 37, "t": "Add user", "type": "series", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Provide the following information to onboard a new user.", "f": ["Step 1: User information", "Step 2: Organizations and roles", "Step 3: Review"]},
{"id": 31, "p": 105, "t": "Email templates", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage email notification templates sent to buyers and suppliers.", "f": ["Templates for email notifications sent to buyers and suppliers", "Pre-populated with default messages", "Corporate user: Edit/customize templates, send for approval", "Admin only: Approve/reject edited templates", "Coming FYQ4"]},
{"id": 73, "p": 31, "t": "Apply template", "type": "dynamic", "r": ["issuer-admin", "visa-admin"], "d": "Replace the content of the selected templates for your chosen buyers. Templates with previously customized content will be overwritten. All modified templates will be sent to a Visa administrator for approval.", "f": ["Templates for email notifications sent to buyers and suppliers", "Pre-populated with default messages", "Visa admin only: Approve/reject edited templates", "Coming FYQ4"]},
{"id": 74, "p": 31, "t": "Template details", "type": "dynamic", "r": ["issuer-admin", "visa-admin"], "d": "Review and edit this email template customization request, or send yourself a test version.", "f": ["Template name", "Bank name", "Company name", "Date submitted", "Status", "Message content", "Reject/approve (Visa admin only)"]},
{"id": 38, "p": 105, "t": "Requested actions", "type": "page", "r": ["visa-admin"], "d": "Review and manage requested actions.", "f": ["For Visa admin only"]},
{"id": 15, "p": 3, "t": "Workspace", "type": "category", "r": ["corporate-user", "corporate-manager", "corporate-admin", "issuer-admin", "visa-admin"], "f": ["Combined Admin and Utilities"]},
{"id": 27, "p": 15, "t": "Accounting solutions", "type": "page", "r": ["corporate-admin", "visa-admin"]},
{"id": 28, "p": 15, "t": "Acquirers", "type": "page", "r": ["corporate-admin", "visa-admin"], "d": "Review your acquirers or add one."},
{"id": 46, "p": 15, "t": "APIs", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Troubleshoot API errors and inspect requests and responses."},
{"id": 32, "p": 15, "t": "File sharing", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review, download, or share reports and files."},
{"id": 33, "p": 15, "t": "Integrations", "type": "page", "r": ["corporate-admin", "issuer-admin", "visa-admin"], "d": "Review and manage your existing software integrations.", "f": ["For corporate admin only"]},
{"id": 53, "p": 15, "t": "Transaction tool", "type": "page", "r": ["visa-admin"]}
];

  var ROLES = [
    { key: 'corporate-user', label: 'Corporate user', color: '#e8743b', shape: 'square' },
    { key: 'corporate-manager', label: 'Corporate manager', color: '#e3ad1c', shape: 'triangle' },
    { key: 'corporate-admin', label: 'Corporate admin', color: '#8a5a1c', shape: 'diamond' },
    { key: 'issuer-admin', label: 'Issuer/bank admin', color: '#435dd5', shape: 'circle' },
    { key: 'visa-admin', label: 'Visa admin', color: '#2f9e6e', shape: 'pentagon' }
  ];
  var TYPES = {
    category: 'Navigation category',
    page: 'Individual page',
    series: 'Series of pages or screens',
    dynamic: 'Dynamic page, not in navigation'
  };
  var SVGNS = 'http://www.w3.org/2000/svg';

  var byId = {}, kids = {};
  DATA.forEach(function (n) { byId[n.id] = n; kids[n.id] = []; });
  DATA.forEach(function (n) { if (n.p !== null) kids[n.p].push(n); });
  var root = DATA.filter(function (n) { return n.p === null; })[0];
  var home = kids[root.id][0];

  function path(n) { var out = []; while (n) { out.unshift(n); n = byId[n.p]; } return out; }
  function countDesc(n) { return kids[n.id].reduce(function (s, c) { return s + 1 + countDesc(c); }, 0); }

  function shapeSvg(shape, color, size) {
    var s = size, h = s / 2, d;
    if (shape === 'square') d = '<rect x="1" y="1" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="1.5"/>';
    else if (shape === 'circle') d = '<circle cx="' + h + '" cy="' + h + '" r="' + (h - 1) + '"/>';
    else if (shape === 'triangle') d = '<path d="M' + h + ' 1L' + (s - 1) + ' ' + (s - 1) + 'H1Z"/>';
    else if (shape === 'diamond') d = '<path d="M' + h + ' 0L' + s + ' ' + h + 'L' + h + ' ' + s + 'L0 ' + h + 'Z"/>';
    else d = '<path d="M' + h + ' 1L' + (s - 1) + ' ' + (s * 0.4) + 'L' + (s * 0.8) + ' ' + (s - 1) + 'H' + (s * 0.2) + 'L1 ' + (s * 0.4) + 'Z"/>';
    return '<svg class="sm-shape" width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" fill="' + color + '" aria-hidden="true">' + d + '</svg>';
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- Shell ----------
  mount.innerHTML =
    '<h4 class="sm-title">Explore the sitemap</h4>' +
    '<div class="sm-toolbar">' +
      '<div class="sm-seg" role="group" aria-label="View">' +
        '<button type="button" data-view="map" aria-pressed="true">Map</button>' +
        '<button type="button" data-view="list" aria-pressed="false">List</button>' +
      '</div>' +
      '<div class="sm-roles" role="group" aria-label="Highlight pages by role">' +
        '<span class="sm-roles-label">Highlight role:</span>' +
        '<button type="button" data-role="" aria-pressed="true">All</button>' +
        ROLES.map(function (r) {
          return '<button type="button" data-role="' + r.key + '" aria-pressed="false">' + shapeSvg(r.shape, r.color, 12) + r.label + '</button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="sm-stage">' +
      '<div class="sm-viewport" tabindex="0" role="application" aria-roledescription="zoomable map" aria-label="Sitemap. Drag or use arrow keys to move, plus and minus to zoom. The List view has the same content as an outline.">' +
        '<svg class="sm-svg"><g class="sm-world"></g></svg>' +
      '</div>' +
      '<div class="sm-zoom">' +
        '<button type="button" data-zoom="in" aria-label="Zoom in">+</button>' +
        '<button type="button" data-zoom="out" aria-label="Zoom out">&minus;</button>' +
        '<button type="button" data-zoom="fit" aria-label="Fit the whole map">Fit</button>' +
        '<button type="button" data-zoom="full" aria-label="Full screen" class="sm-full">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>' +
        '</button>' +
      '</div>' +
      '<p class="sm-hint">Drag to move. Pinch, or hold Ctrl or &#8984; while scrolling, to zoom. Select a page for details.</p>' +
      '<aside class="sm-panel" hidden aria-live="polite"></aside>' +
    '</div>' +
    '<div class="sm-list" hidden></div>' +
    '<ul class="sm-legend" aria-label="Legend">' +
      Object.keys(TYPES).map(function (t) { return '<li><span class="sm-swatch t-' + t + '"></span>' + TYPES[t] + '</li>'; }).join('') +
    '</ul>';

  var viewport = mount.querySelector('.sm-viewport');
  var svg = mount.querySelector('.sm-svg');
  var world = mount.querySelector('.sm-world');
  var panel = mount.querySelector('.sm-panel');
  var stage = mount.querySelector('.sm-stage');
  var hint = mount.querySelector('.sm-hint');

  // ---------- Layout ----------
  var ROWS = 1, COLW = 230, GAP = 30, INDENT = 22, VGAP = 10, TOP = 200;
  var measure = document.createElement('canvas').getContext('2d');
  function wrap(text, width, font) {
    measure.font = font;
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && measure.measureText(t).width > width) { lines.push(line); line = w; } else line = t;
    });
    lines.push(line);
    return lines;
  }
  var FONT = '600 14px Manrope, sans-serif', FONT_CAT = '700 16px Raleway, sans-serif';

  var boxes = {};      // id -> {x,y,w,h,lines}
  var lines = [];      // connector paths
  var bounds;

  function layout() {
    boxes = {}; lines = [];
    var cols = kids[home.id];
    function box(n, x, y, w, cat) {
      var ls = wrap(n.t, w - 28, cat ? FONT_CAT : FONT);
      var h = cat ? 30 + ls.length * 20 + 18 : 20 + ls.length * 19;
      boxes[n.id] = { x: x, y: y, w: w, h: h, lines: ls };
      return boxes[n.id];
    }
    var rb = box(root, 0, 0, 180, false);
    var hb = box(home, 180 + 70, 0, 180, false);
    lines.push('M' + (rb.x + rb.w) + ' ' + (rb.h / 2) + 'H' + hb.x);
    // Other ways in (QuickBooks login) sit under Login.
    var ay = rb.h + 14;
    kids[root.id].forEach(function (k) {
      if (k === home) return;
      var b = box(k, 22, ay, 180, false);
      lines.push('M14 ' + rb.h + 'V' + (b.y + b.h / 2 - 6) + 'q0 6 6 6H' + b.x);
      ay += b.h + VGAP;
    });
    // Nav columns can wrap into ROWS rows. Each row hangs from its own bus line,
    // and a trunk down the left edge joins the buses back to Home.
    var perRow = Math.ceil(cols.length / ROWS), TRUNK = -18;
    var rowTop = TOP, busY = TOP - 44, firstBus = busY, bottom = 0, widest = 0;
    for (var r = 0; r * perRow < cols.length; r++) {
      var row = cols.slice(r * perRow, (r + 1) * perRow);
      busY = rowTop - 44;
      lines.push('M' + (ROWS > 1 ? TRUNK : 26) + ' ' + busY + 'H' + ((row.length - 1) * (COLW + GAP) + 26));
      var rowBottom = rowTop;
      row.forEach(function (c, i) {
        var cx = i * (COLW + GAP);
        var cb = box(c, cx, rowTop, COLW, true);
        lines.push('M' + (cx + 26) + ' ' + busY + 'V' + rowTop);
        var y = rowTop + cb.h + VGAP + 6;
        (function walk(parent, depth) {
          kids[parent.id].forEach(function (k) {
            var b = box(k, cx + INDENT * depth, y, COLW - INDENT * depth, false);
            var pb = boxes[parent.id];
            var px = pb.x + (depth === 1 ? 26 : 14);
            lines.push('M' + px + ' ' + (pb.y + pb.h) + 'V' + (b.y + b.h / 2 - 6) + 'q0 6 6 6H' + b.x);
            y += b.h + VGAP;
            walk(k, depth + 1);
          });
        })(c, 1);
        rowBottom = Math.max(rowBottom, y);
      });
      widest = Math.max(widest, row.length);
      bottom = rowBottom;
      rowTop = rowBottom + 110;
    }
    // Home down to the first bus, and the trunk from the first bus to the last.
    lines.push('M' + (hb.x + 26) + ' ' + hb.h + 'V' + firstBus);
    if (busY > firstBus) lines.push('M' + TRUNK + ' ' + firstBus + 'V' + busY);
    bounds = { x: -60, y: -40, w: widest * (COLW + GAP) - GAP + 100, h: bottom + 80 };
  }

  function draw() {
    var out = '<g class="sm-lines">' + lines.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>';
    DATA.forEach(function (n) {
      var b = boxes[n.id];
      var cat = n.type === 'category';
      var t = n === root || n === home ? 'root' : n.type;
      var g = '<g class="sm-node t-' + t + '" data-id="' + n.id + '" transform="translate(' + b.x + ' ' + b.y + ')">';
      if (n.type === 'series') g += '<rect class="sm-stack" x="5" y="5" width="' + b.w + '" height="' + b.h + '" rx="10"/>';
      g += '<rect class="sm-box" width="' + b.w + '" height="' + b.h + '" rx="10"/>';
      b.lines.forEach(function (l, i) {
        g += '<text x="14" y="' + ((cat ? 30 : 26) + i * (cat ? 20 : 19)) + '"' + (cat ? ' class="sm-cat"' : '') + '>' + esc(l) + '</text>';
      });
      if (cat) {
        var c = countDesc(n);
        g += '<text class="sm-count" x="14" y="' + (30 + b.lines.length * 20 + 2) + '">' + (n.sub || (c ? c + (c === 1 ? ' page' : ' pages') : 'Single page')) + '</text>';
      }
      out += g + '</g>';
    });
    world.innerHTML = out;
  }

  // ---------- Pan and zoom ----------
  var view = { k: 0.8, x: 24, y: 24 }, MIN = 0.15, MAX = 2.5;
  var touched = false; // set once someone pans or zooms, so a late re-layout doesn't move their view
  function apply() { world.setAttribute('transform', 'translate(' + view.x + ' ' + view.y + ') scale(' + view.k + ')'); }
  function zoomAt(k, cx, cy) {
    touched = true;
    k = Math.max(MIN, Math.min(MAX, k));
    view.x = cx - (cx - view.x) * (k / view.k);
    view.y = cy - (cy - view.y) * (k / view.k);
    view.k = k; apply();
  }
  function center() { return { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 }; }
  function fit() {
    if (!viewport.clientWidth) return; // hidden (e.g. behind the password gate); fit again once shown
    var w = viewport.clientWidth, h = viewport.clientHeight - 56; // keep clear of the hint and zoom buttons
    var k = Math.min(w / bounds.w, h / bounds.h);
    view.k = Math.max(MIN, k);
    view.x = (w - bounds.w * view.k) / 2 - bounds.x * view.k;
    view.y = (h - bounds.h * view.k) / 2 - bounds.y * view.k;
    apply();
  }

  var pointers = {}, drag = null, moved = false, pinch = null;
  viewport.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 1) { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; }
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k };
      drag = null; moved = true;
    }
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (pinch && ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]], r = viewport.getBoundingClientRect();
      zoomAt(pinch.k * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    } else if (drag) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) > 4) { moved = true; viewport.setPointerCapture(e.pointerId); viewport.classList.add('is-dragging'); }
      if (moved) { touched = true; view.x = drag.vx + dx; view.y = drag.vy + dy; apply(); }
    }
  });
  function end(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinch = null;
    if (!Object.keys(pointers).length) { drag = null; viewport.classList.remove('is-dragging'); }
  }
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);

  var hintTimer;
  viewport.addEventListener('wheel', function (e) {
    var full = mount.classList.contains('is-full');
    if (!(e.ctrlKey || e.metaKey || full)) {
      // Leave normal scrolling to the page; remind people how to zoom.
      hint.classList.add('is-loud');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { hint.classList.remove('is-loud'); }, 1400);
      return;
    }
    e.preventDefault();
    var r = viewport.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(view.k * Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    else { view.x -= e.deltaX; view.y -= e.deltaY; apply(); }
  }, { passive: false });

  viewport.addEventListener('keydown', function (e) {
    var c = center(), step = 60;
    if (e.key === '+' || e.key === '=') zoomAt(view.k * 1.25, c.x, c.y);
    else if (e.key === '-' || e.key === '_') zoomAt(view.k / 1.25, c.x, c.y);
    else if (e.key === '0') fit();
    else if (e.key === 'ArrowLeft') { view.x += step; apply(); }
    else if (e.key === 'ArrowRight') { view.x -= step; apply(); }
    else if (e.key === 'ArrowUp') { view.y += step; apply(); }
    else if (e.key === 'ArrowDown') { view.y -= step; apply(); }
    else if (e.key === 'Escape') closePanel();
    else return;
    e.preventDefault();
  });

  mount.querySelector('.sm-zoom').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var c = center(), z = b.getAttribute('data-zoom');
    if (z === 'in') zoomAt(view.k * 1.3, c.x, c.y);
    else if (z === 'out') zoomAt(view.k / 1.3, c.x, c.y);
    else if (z === 'fit') fit();
    else if (z === 'full') toggleFull();
  });

  // Full screen, with a fixed-position fallback where the Fullscreen API isn't available (iPhone Safari).
  function toggleFull() {
    var on = !mount.classList.contains('is-full');
    var req = mount.requestFullscreen || mount.webkitRequestFullscreen;
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (on && req) { req.call(mount); return; }
    if (!on && (document.fullscreenElement || document.webkitFullscreenElement)) { exit.call(document); return; }
    setFull(on);
  }
  function setFull(on) {
    mount.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('sm-locked', on && !(document.fullscreenElement || document.webkitFullscreenElement));
    mount.querySelector('.sm-full').setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    requestAnimationFrame(fit);
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { setFull(!!(document.fullscreenElement || document.webkitFullscreenElement)); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mount.classList.contains('is-full') && !document.fullscreenElement) setFull(false);
  });

  // ---------- Details ----------
  function rolesHtml(n) {
    return '<ul class="sm-rolelist">' + ROLES.filter(function (r) { return n.r.indexOf(r.key) > -1; }).map(function (r) {
      return '<li>' + shapeSvg(r.shape, r.color, 12) + r.label + '</li>';
    }).join('') + '</ul>';
  }
  function detailsHtml(n) {
    var h = '';
    if (n.d) h += '<p>' + esc(n.d) + '</p>';
    if (n.r.length) h += '<h4>Who can access it</h4>' + rolesHtml(n);
    if (n.f) h += '<h4>Key features</h4><ul class="sm-feat">' + n.f.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    if (n.note) h += '<p class="sm-note">' + esc(n.note) + '</p>';
    return h;
  }
  var selected = null;
  function openPanel(n) {
    selected = n;
    panel.innerHTML =
      '<button type="button" class="sm-close" aria-label="Close details">&times;</button>' +
      '<p class="sm-crumbs">' + path(n).slice(0, -1).map(function (a) { return esc(a.t); }).join(' &rsaquo; ') + '</p>' +
      '<h3>' + esc(n.t) + '</h3>' +
      '<p class="sm-type"><span class="sm-swatch t-' + n.type + '"></span>' + TYPES[n.type] + '</p>' +
      detailsHtml(n);
    panel.hidden = false;
    var onPath = {}; path(n).forEach(function (a) { onPath[a.id] = 1; });
    world.querySelectorAll('.sm-node').forEach(function (g) {
      var id = +g.getAttribute('data-id');
      g.classList.toggle('is-selected', id === n.id);
      g.classList.toggle('is-path', !!onPath[id] && id !== n.id);
    });
  }
  function closePanel() {
    panel.hidden = true; selected = null;
    world.querySelectorAll('.is-selected, .is-path').forEach(function (g) { g.classList.remove('is-selected', 'is-path'); });
  }
  viewport.addEventListener('click', function (e) {
    if (moved) return;
    var g = e.target.closest('.sm-node');
    if (g) openPanel(byId[g.getAttribute('data-id')]); else closePanel();
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('.sm-close')) { closePanel(); viewport.focus(); } });

  // ---------- Role highlight ----------
  var role = '';
  mount.querySelector('.sm-roles').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    role = b.getAttribute('data-role');
    mount.querySelectorAll('.sm-roles button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    mount.classList.toggle('has-role', !!role);
    world.querySelectorAll('.sm-node').forEach(function (g) {
      g.classList.toggle('is-dim', !!role && byId[g.getAttribute('data-id')].r.indexOf(role) < 0);
    });
    list.querySelectorAll('[data-id]').forEach(function (li) {
      li.classList.toggle('is-dim', !!role && byId[li.getAttribute('data-id')].r.indexOf(role) < 0);
    });
  });

  // ---------- List view ----------
  var list = mount.querySelector('.sm-list');
  function listItem(n) {
    var body = detailsHtml(n), sub = kids[n.id];
    var label = '<span class="sm-li-title">' + esc(n.t) + '</span>' + (n.type !== 'page' && n.type !== 'category' ? ' <span class="sm-tag t-' + n.type + '">' + (n.type === 'series' ? 'Series' : 'Not in nav') + '</span>' : '');
    var h = '<li data-id="' + n.id + '" class="li-' + n.type + '">' + (body ? '<details><summary>' + label + '</summary><div class="sm-li-body">' + body + '</div></details>' : '<div class="sm-li-plain">' + label + '</div>');
    if (sub.length) h += '<ul>' + sub.map(listItem).join('') + '</ul>';
    return h + '</li>';
  }
  list.innerHTML = '<ul class="sm-tree">' + listItem(root) + '</ul>';

  mount.querySelector('.sm-seg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = b.getAttribute('data-view');
    mount.querySelectorAll('.sm-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    stage.hidden = v !== 'map';
    list.hidden = v !== 'list';
    mount.classList.toggle('is-list', v === 'list');
  });

  // Open on the whole map. Lay out again once the web fonts load, since label widths change.
  function build() { layout(); draw(); if (selected) openPanel(selected); if (!touched) fit(); }
  build();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  // The map may start hidden behind a password gate; fit it once it's shown.
  document.addEventListener('gate:open', function () { if (!touched) fit(); });
})();
