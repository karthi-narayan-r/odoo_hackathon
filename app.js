/**
 * AssetFlow State & DB Manager
 * Holds standard definitions of tables and manages mock data in localStorage:
 * - users (id, name, email, role, department_id)
 * - departments (id, name, parent_dept_id, head_user_id, status)
 * - assets (id, tag, name, category, status, department_id, location)
 * - allocations (id, asset_id, user_id, allocated_at, returned_at, condition_notes)
 * - transfer_requests (id, asset_id, from_user_id, to_user_id, reason, status)
 * - bookings (id, resource_id, user_id, start_time, end_time, status)
 * - maintenance_tickets (id, asset_id, issue, status, technician)
 * - audit_cycles (id, department_id, date_range, auditors, status)
 * - audit_items (id, audit_cycle_id, asset_id, verification_status)
 * - activity_logs (id, type, message, timestamp)
 */

const DB = {
  get(key) {
    const val = localStorage.getItem('assetflow_' + key);
    return val ? JSON.parse(val) : null;
  },
  set(key, value) {
    localStorage.setItem('assetflow_' + key, JSON.stringify(value));
  },
  init() {
    if (!this.get('users')) {
      const initialUsers = [
        { id: 1, name: 'Alex Rivera', email: 'alex@company.com', role: 'admin', department_id: 1 },
        { id: 2, name: 'Priya Shah', email: 'priya@company.com', role: 'employee', department_id: 1 },
        { id: 3, name: 'Niklas Mehta', email: 'niklas@company.com', role: 'employee', department_id: 2 },
        { id: 4, name: 'Sam Patel', email: 'sam@company.com', role: 'employee', department_id: 3 }
      ];
      this.set('users', initialUsers);
    }
    if (!this.get('departments')) {
      const initialDepts = [
        { id: 1, name: 'Engineering', parent_dept_id: null, head_user_id: 1, status: 'active' },
        { id: 2, name: 'Facilities', parent_dept_id: null, head_user_id: 3, status: 'active' },
        { id: 3, name: 'Field Ops', parent_dept_id: 1, head_user_id: 4, status: 'inactive' }
      ];
      this.set('departments', initialDepts);
    }
    if (!this.get('assets')) {
      const initialAssets = [
        { id: 1, tag: 'AF-0012', name: 'Dell Laptop', category: 'Electronics', status: 'allocated', department_id: 1, location: 'Bengaluru' },
        { id: 2, tag: 'AF-0082', name: 'Projector', category: 'Electronics', status: 'maintenance', department_id: 1, location: 'HQ Floor 2' },
        { id: 3, tag: 'AF-0031', name: 'Office Chair', category: 'Furniture', status: 'available', department_id: 2, location: 'Warehouse' },
        { id: 4, tag: 'AF-0099', name: 'Server Rack', category: 'Infrastructure', status: 'available', department_id: 1, location: 'Server Room' }
      ];
      this.set('assets', initialAssets);
    }
    if (!this.get('allocations')) {
      const initialAllocations = [
        { id: 1, asset_id: 1, user_id: 2, allocated_at: '2026-07-01', returned_at: null, condition_notes: 'New deployment' }
      ];
      this.set('allocations', initialAllocations);
    }
    if (!this.get('transfer_requests')) {
      const initialTransfers = [
        { id: 1, asset_id: 1, from_user_id: 2, to_user_id: 3, reason: 'Cross-functional project onboarding', status: 'pending' }
      ];
      this.set('transfer_requests', initialTransfers);
    }
    if (!this.get('bookings')) {
      const initialBookings = [
        { id: 1, resource_id: 'Conference Room 22', user_id: 2, start_time: '09:00', end_time: '10:00', status: 'confirmed' }
      ];
      this.set('bookings', initialBookings);
    }
    if (!this.get('maintenance_tickets')) {
      const initialMaintenance = [
        { id: 1, asset_id: 2, issue: 'Projector lamp not turning on', status: 'pending', technician: 'Tech Team A' }
      ];
      this.set('maintenance_tickets', initialMaintenance);
    }
    if (!this.get('audit_cycles')) {
      const initialAudits = [
        { id: 1, department_id: 1, date_range: '2026-07-01 to 2026-07-15', auditors: 'A. Rao, S. Desai', status: 'open' }
      ];
      this.set('audit_cycles', initialAudits);
    }
    if (!this.get('audit_items')) {
      const initialAuditItems = [
        { id: 1, audit_cycle_id: 1, asset_id: 1, verification_status: 'verified' },
        { id: 2, audit_cycle_id: 1, asset_id: 2, verification_status: 'missing' },
        { id: 3, audit_cycle_id: 1, asset_id: 4, verification_status: 'damaged' }
      ];
      this.set('audit_items', initialAuditItems);
    }
    if (!this.get('activity_logs')) {
      const initialLogs = [
        { id: 1, type: 'assignment', message: 'Laptop AF-0012 assigned to Priya Shah', timestamp: '2h ago' },
        { id: 2, type: 'maintenance', message: 'Maintenance request AF-0082 approved', timestamp: '15m ago' }
      ];
      this.set('activity_logs', initialLogs);
    }
  }
};

// Global App State
const state = {
  currentUser: null,
  activeScreen: 'dashboard',
  authTab: 'login'
};

// Log helper
function logActivity(type, message) {
  const logs = DB.get('activity_logs') || [];
  const newLog = {
    id: logs.length + 1,
    type,
    message,
    timestamp: 'Just now'
  };
  logs.unshift(newLog);
  DB.set('activity_logs', logs);
}

// Render dynamic screen logic
function navigateTo(screenId) {
  state.activeScreen = screenId;
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-screen') === screenId);
  });
  renderActiveScreen();
}

function initRoleSwitcher() {
  const select = document.getElementById('user-role-switcher');
  if (!select) return;
  const users = DB.get('users') || [];
  select.innerHTML = users.map(u => `<option value="${u.id}" ${state.currentUser && state.currentUser.id === u.id ? 'selected' : ''}>As ${u.name} (${u.role})</option>`).join('');
  select.onchange = (e) => {
    const selectedUserId = parseInt(e.target.value);
    state.currentUser = users.find(u => u.id === selectedUserId);
    document.getElementById('header-user-name').innerText = state.currentUser.name;
    document.getElementById('header-user-role').innerText = state.currentUser.role;
    
    // Toggle Admin navigation options
    document.querySelectorAll('.admin-only').forEach(el => {
      el.style.display = state.currentUser.role === 'admin' ? 'flex' : 'none';
    });
    
    renderActiveScreen();
  };
}

function checkAuthentication() {
  const userSession = sessionStorage.getItem('assetflow_session');
  if (userSession) {
    state.currentUser = JSON.parse(userSession);
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('header-user-name').innerText = state.currentUser.name;
    document.getElementById('header-user-role').innerText = state.currentUser.role;
    initRoleSwitcher();
    navigateTo('dashboard');
  } else {
    document.getElementById('auth-screen').classList.remove('hidden');
    setupAuthForm();
  }
}

function setupAuthForm() {
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const groupName = document.getElementById('group-name');
  const groupDept = document.getElementById('group-dept');
  const submitBtn = document.getElementById('btn-auth-submit');
  
  const depts = DB.get('departments') || [];
  const deptSelect = document.getElementById('auth-dept');
  deptSelect.innerHTML = depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('');

  tabLogin.onclick = () => {
    state.authTab = 'login';
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    groupName.style.display = 'none';
    groupDept.style.display = 'none';
    submitBtn.innerText = 'Sign In';
  };

  tabSignup.onclick = () => {
    state.authTab = 'signup';
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    groupName.style.display = 'block';
    groupDept.style.display = 'block';
    submitBtn.innerText = 'Create Account';
  };

  document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    
    if (state.authTab === 'login') {
      const users = DB.get('users') || [];
      const user = users.find(u => u.email === email);
      if (user) {
        state.currentUser = user;
        sessionStorage.setItem('assetflow_session', JSON.stringify(user));
        document.getElementById('auth-screen').classList.add('hidden');
        initRoleSwitcher();
        navigateTo('dashboard');
      } else {
        alert('Invalid email or credentials. Please try again.');
      }
    } else {
      const name = document.getElementById('auth-name').value;
      const deptId = parseInt(deptSelect.value);
      const users = DB.get('users') || [];
      const newUser = {
        id: users.length + 1,
        name,
        email,
        role: 'employee',
        department_id: deptId
      };
      users.push(newUser);
      DB.set('users', users);
      state.currentUser = newUser;
      sessionStorage.setItem('assetflow_session', JSON.stringify(newUser));
      document.getElementById('auth-screen').classList.add('hidden');
      initRoleSwitcher();
      navigateTo('dashboard');
    }
  };
}

// Render dynamic content views
function renderActiveScreen() {
  const container = document.getElementById('content-container');
  const title = document.getElementById('page-title');
  title.innerText = state.activeScreen.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');

  // Admin access validation
  const adminOnlyScreens = ['org-setup'];
  if (adminOnlyScreens.includes(state.activeScreen) && state.currentUser.role !== 'admin') {
    container.innerHTML = `
      <div class="glass-card text-center" style="margin-top: 40px;">
        <h2 style="color: var(--danger);">Access Denied</h2>
        <p style="margin-top: 10px; color: var(--text-secondary);">You must have Administrator privileges to view this page.</p>
      </div>
    `;
    return;
  }

  switch(state.activeScreen) {
    case 'dashboard':
      renderDashboard(container);
      break;
    case 'org-setup':
      renderOrgSetup(container);
      break;
    case 'assets':
      renderAssetDirectory(container);
      break;
    case 'allocation':
      renderAllocationTransfer(container);
      break;
    case 'booking':
      renderResourceBooking(container);
      break;
    case 'maintenance':
      renderMaintenance(container);
      break;
    case 'audit':
      renderAudit(container);
      break;
    case 'reports':
      renderReports(container);
      break;
    case 'logs':
      renderActivityLogs(container);
      break;
  }
}

// 1. Dashboard Screen Component
function renderDashboard(container) {
  const assets = DB.get('assets') || [];
  const bookings = DB.get('bookings') || [];
  const transfers = DB.get('transfer_requests') || [];
  const logs = DB.get('activity_logs') || [];
  
  const availableCount = assets.filter(a => a.status === 'available').length;
  const allocatedCount = assets.filter(a => a.status === 'allocated').length;
  const maintenanceCount = assets.filter(a => a.status === 'maintenance').length;
  const activeBookings = bookings.filter(b => b.status === 'confirmed').length;
  const pendingTransfers = transfers.filter(t => t.status === 'pending').length;

  container.innerHTML = `
    <!-- Stats Overview Row -->
    <div class="stats-grid">
      <div class="glass-card stat-card">
        <div class="stat-card-left">
          <h3>Available Assets</h3>
          <div class="stat-value">${availableCount}</div>
        </div>
        <div class="stat-card-right">
          <div class="stat-icon">✓</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card-left">
          <h3>Allocated Assets</h3>
          <div class="stat-value">${allocatedCount}</div>
        </div>
        <div class="stat-card-right">
          <div class="stat-icon">⇄</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card-left">
          <h3>Under Maintenance</h3>
          <div class="stat-value">${maintenanceCount}</div>
        </div>
        <div class="stat-card-right">
          <div class="stat-icon">⚙</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card-left">
          <h3>Active Bookings</h3>
          <div class="stat-value">${activeBookings}</div>
        </div>
        <div class="stat-card-right">
          <div class="stat-icon">⌛</div>
        </div>
      </div>
    </div>

    <!-- Overview details and live feed -->
    <div class="dashboard-grid">
      <div class="glass-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px;">
          <h2 style="font-family:'Outfit';">Today's Quick Operations</h2>
        </div>
        <div style="display:flex; gap:16px; margin-bottom: 24px;">
          <button class="btn btn-primary" onclick="navigateTo('assets')">+ Register Asset</button>
          <button class="btn btn-secondary" onclick="navigateTo('booking')">Book Resource</button>
          <button class="btn btn-secondary" onclick="navigateTo('allocation')">Raise Request</button>
        </div>
        
        <!-- Danger alert if assets overdue or maintenance tickets high -->
        ${pendingTransfers > 0 ? `
          <div class="alert-banner">
            <span>⚠️ <strong>${pendingTransfers} pending asset transfer request(s)</strong> awaiting decision.</span>
            <button class="btn btn-secondary btn-icon" onclick="navigateTo('allocation')" style="padding: 4px 10px; font-size:12px;">Review</button>
          </div>
        ` : ''}
        
        <h3 style="font-family:'Outfit'; margin-top:20px;">Recent System Activity</h3>
        <div class="list-feed">
          ${logs.slice(0, 5).map(l => `
            <div class="feed-item">
              <div class="feed-indicator ${l.type === 'assignment' ? 'primary' : 'success'}"></div>
              <div class="feed-content">
                <p>${l.message}</p>
                <span class="feed-time">${l.timestamp}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="glass-card">
        <h2 style="font-family:'Outfit'; margin-bottom:16px;">Quick Stats</h2>
        <div class="form-group">
          <label>Audit Status</label>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top: 6px;">
            <span>Cycle July 2026</span>
            <span class="badge badge-available">Open</span>
          </div>
        </div>
        <div class="form-group" style="margin-top:20px;">
          <label>Compliance Rate</label>
          <div style="font-size:24px; font-weight:700; color:var(--secondary); margin-top:4px;">94.2%</div>
        </div>
      </div>
    </div>
  `;
}

// 2. Organization Setup Screen (Admin Only)
function renderOrgSetup(container) {
  const depts = DB.get('departments') || [];
  const users = DB.get('users') || [];

  const renderDeptsTable = () => {
    return depts.map(d => {
      const parent = depts.find(p => p.id === d.parent_dept_id);
      const head = users.find(u => u.id === d.head_user_id);
      return `
        <tr>
          <td><strong>${d.name}</strong></td>
          <td>${head ? head.name : 'Unassigned'}</td>
          <td>${parent ? parent.name : '—'}</td>
          <td>
            <span class="badge ${d.status === 'active' ? 'badge-available' : 'badge-allocated'}">${d.status}</span>
          </td>
          <td>
            <button class="btn btn-secondary" onclick="editDept(${d.id})" style="padding: 6px 12px; font-size:12px;">Edit</button>
          </td>
        </tr>
      `;
    }).join('');
  };

  container.innerHTML = `
    <div class="glass-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
        <h2 style="font-family:'Outfit';">Department Hierarchy & Management</h2>
        <button class="btn btn-primary" onclick="showAddDeptModal()">+ Add Department</button>
      </div>

      <div class="table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Head of Department</th>
              <th>Parent Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${renderDeptsTable()}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Department Modal Overlay -->
    <div id="dept-modal" class="hidden" style="position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:200;">
      <div class="glass-card" style="width:100%; max-width:480px; background:var(--bg-secondary);">
        <h3 id="dept-modal-title" style="margin-bottom:20px; font-family:'Outfit';">Add New Department</h3>
        <form id="dept-form">
          <input type="hidden" id="dept-id">
          <div class="form-group">
            <label for="dept-name">Department Name</label>
            <input type="text" id="dept-name" required class="form-control">
          </div>
          <div class="form-group">
            <label for="dept-head">Department Head</label>
            <select id="dept-head" class="form-control">
              ${users.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="dept-parent">Parent Department</label>
            <select id="dept-parent" class="form-control">
              <option value="">None (Top Level)</option>
              ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="dept-status">Status</label>
            <select id="dept-status" class="form-control">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
            <button type="button" class="btn btn-secondary" onclick="closeDeptModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Form handler
  document.getElementById('dept-form').onsubmit = (e) => {
    e.preventDefault();
    const idVal = document.getElementById('dept-id').value;
    const name = document.getElementById('dept-name').value;
    const headId = parseInt(document.getElementById('dept-head').value);
    const parentVal = document.getElementById('dept-parent').value;
    const parentId = parentVal ? parseInt(parentVal) : null;
    const status = document.getElementById('dept-status').value;

    let departments = DB.get('departments') || [];

    if (idVal) {
      // Update
      const id = parseInt(idVal);
      departments = departments.map(d => d.id === id ? { ...d, name, head_user_id: headId, parent_dept_id: parentId, status } : d);
      logActivity('org-setup', `Department "${name}" updated successfully`);
    } else {
      // Create
      const newDept = {
        id: departments.length ? Math.max(...departments.map(d => d.id)) + 1 : 1,
        name,
        parent_dept_id: parentId,
        head_user_id: headId,
        status
      };
      departments.push(newDept);
      logActivity('org-setup', `New department "${name}" registered`);
    }

    DB.set('departments', departments);
    closeDeptModal();
    renderOrgSetup(container);
  };
}

// Department Helpers
window.showAddDeptModal = () => {
  document.getElementById('dept-id').value = '';
  document.getElementById('dept-name').value = '';
  document.getElementById('dept-parent').value = '';
  document.getElementById('dept-status').value = 'active';
  document.getElementById('dept-modal-title').innerText = 'Add New Department';
  document.getElementById('dept-modal').classList.remove('hidden');
};

window.editDept = (id) => {
  const depts = DB.get('departments') || [];
  const dept = depts.find(d => d.id === id);
  if (!dept) return;

  document.getElementById('dept-id').value = dept.id;
  document.getElementById('dept-name').value = dept.name;
  document.getElementById('dept-head').value = dept.head_user_id;
  document.getElementById('dept-parent').value = dept.parent_dept_id || '';
  document.getElementById('dept-status').value = dept.status;
  document.getElementById('dept-modal-title').innerText = 'Edit Department';
  document.getElementById('dept-modal').classList.remove('hidden');
};

window.closeDeptModal = () => {
  document.getElementById('dept-modal').classList.add('hidden');
};

// 3. Asset Directory Screen Component
function renderAssetDirectory(container) {
  const assets = DB.get('assets') || [];
  const depts = DB.get('departments') || [];

  const renderAssetTable = (filteredAssets) => {
    return filteredAssets.map(a => {
      const dept = depts.find(d => d.id === a.department_id);
      return `
        <tr>
          <td><strong>${a.tag}</strong></td>
          <td>${a.name}</td>
          <td>${a.category}</td>
          <td><span class="badge badge-${a.status}">${a.status}</span></td>
          <td>${dept ? dept.name : 'Unassigned'}</td>
          <td>${a.location}</td>
        </tr>
      `;
    }).join('');
  };

  container.innerHTML = `
    <div class="glass-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px; flex-wrap: wrap; gap:16px;">
        <h2 style="font-family:'Outfit';">Enterprise Asset Inventory</h2>
        ${state.currentUser.role === 'admin' ? `<button class="btn btn-primary" onclick="showRegisterAssetModal()">+ Register Asset</button>` : ''}
      </div>

      <!-- Filters Section -->
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:16px; margin-bottom:24px;">
        <input type="text" id="search-assets" placeholder="Search by tag, serial, or name..." class="form-control">
        <select id="filter-category" class="form-control">
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Furniture">Furniture</option>
          <option value="Infrastructure">Infrastructure</option>
        </select>
        <select id="filter-status" class="form-control">
          <option value="">All Statuses</option>
          <option value="available">Available</option>
          <option value="allocated">Allocated</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <select id="filter-dept" class="form-control">
          <option value="">All Departments</option>
          ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
        </select>
      </div>

      <div class="table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Tag / Code</th>
              <th>Asset Name</th>
              <th>Category</th>
              <th>Status</th>
              <th>Department</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody id="assets-table-body">
            ${renderAssetTable(assets)}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Register Asset Modal Overlay -->
    <div id="asset-modal" class="hidden" style="position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:200;">
      <div class="glass-card" style="width:100%; max-width:480px; background:var(--bg-secondary);">
        <h3 style="margin-bottom:20px; font-family:'Outfit';">Register New Asset</h3>
        <form id="asset-form">
          <div class="form-group">
            <label for="asset-tag">Asset Tag (e.g. AF-1002)</label>
            <input type="text" id="asset-tag" required class="form-control" placeholder="AF-XXXX">
          </div>
          <div class="form-group">
            <label for="asset-name">Asset Name</label>
            <input type="text" id="asset-name" required class="form-control" placeholder="e.g. iPad Pro">
          </div>
          <div class="form-group">
            <label for="asset-category">Category</label>
            <select id="asset-category" class="form-control">
              <option value="Electronics">Electronics</option>
              <option value="Furniture">Furniture</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
          </div>
          <div class="form-group">
            <label for="asset-dept">Department Assignee</label>
            <select id="asset-dept" class="form-control">
              ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="asset-location">Location / Office Floor</label>
            <input type="text" id="asset-location" required class="form-control" placeholder="e.g. Floor 3 Hub">
          </div>
          <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
            <button type="button" class="btn btn-secondary" onclick="closeAssetModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Register</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Search & Filter event listener
  const searchInput = document.getElementById('search-assets');
  const catFilter = document.getElementById('filter-category');
  const statusFilter = document.getElementById('filter-status');
  const deptFilter = document.getElementById('filter-dept');
  const tableBody = document.getElementById('assets-table-body');

  const filterAction = () => {
    const q = searchInput.value.toLowerCase();
    const cat = catFilter.value;
    const status = statusFilter.value;
    const deptId = deptFilter.value ? parseInt(deptFilter.value) : null;

    let filtered = assets.filter(a => {
      const matchesSearch = a.name.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q) || a.location.toLowerCase().includes(q);
      const matchesCat = !cat || a.category === cat;
      const matchesStatus = !status || a.status === status;
      const matchesDept = !deptId || a.department_id === deptId;
      return matchesSearch && matchesCat && matchesStatus && matchesDept;
    });

    tableBody.innerHTML = renderAssetTable(filtered);
  };

  searchInput.oninput = filterAction;
  catFilter.onchange = filterAction;
  statusFilter.onchange = filterAction;
  deptFilter.onchange = filterAction;

  // Form submission handler
  document.getElementById('asset-form').onsubmit = (e) => {
    e.preventDefault();
    const tag = document.getElementById('asset-tag').value;
    const name = document.getElementById('asset-name').value;
    const category = document.getElementById('asset-category').value;
    const department_id = parseInt(document.getElementById('asset-dept').value);
    const location = document.getElementById('asset-location').value;

    const allAssets = DB.get('assets') || [];
    const newAsset = {
      id: allAssets.length ? Math.max(...allAssets.map(a => a.id)) + 1 : 1,
      tag,
      name,
      category,
      status: 'available',
      department_id,
      location
    };
    allAssets.push(newAsset);
    DB.set('assets', allAssets);
    logActivity('assets', `Asset "${name}" (${tag}) registered`);
    closeAssetModal();
    renderAssetDirectory(container);
  };
}

window.showRegisterAssetModal = () => {
  document.getElementById('asset-modal').classList.remove('hidden');
};
window.closeAssetModal = () => {
  document.getElementById('asset-modal').classList.add('hidden');
};

// 4. Allocation & Transfer Component (With Core Business Rule)
function renderAllocationTransfer(container) {
  const assets = DB.get('assets') || [];
  const users = DB.get('users') || [];
  const allocations = DB.get('allocations') || [];
  const transfers = DB.get('transfer_requests') || [];

  let selectedAssetId = null;

  container.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; align-items:start;">
      <div class="glass-card">
        <h2 style="font-family:'Outfit'; margin-bottom:16px;">Core Allocation & Transfer Flow</h2>
        <div class="form-group">
          <label for="flow-asset-select">Select Asset to Allocate or Request Transfer</label>
          <select id="flow-asset-select" class="form-control">
            <option value="">-- Choose Asset --</option>
            ${assets.map(a => `<option value="${a.id}">${a.tag} - ${a.name} (${a.status})</option>`).join('')}
          </select>
        </div>

        <!-- Dynamic Rule Output Card -->
        <div id="allocation-rule-info" class="hidden" style="margin-top:20px; padding:16px; border-radius:8px; margin-bottom: 20px;"></div>

        <!-- Dynamic Interaction Area -->
        <div id="allocation-action-area" class="hidden">
          <form id="allocation-flow-form">
            <div class="form-group" id="from-employee-group">
              <label for="flow-from-emp">From Employee (Auto-Detected)</label>
              <input type="text" id="flow-from-emp" readonly class="form-control">
            </div>
            <div class="form-group">
              <label for="flow-to-emp">Assign / Transfer To</label>
              <select id="flow-to-emp" class="form-control">
                ${users.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="flow-reason">Reason</label>
              <textarea id="flow-reason" required rows="3" class="form-control" placeholder="Business purpose..."></textarea>
            </div>
            <button type="submit" id="btn-flow-submit" class="btn btn-primary btn-block">Submit Allocation</button>
          </form>
        </div>
      </div>

      <!-- History log card -->
      <div class="glass-card">
        <h2 style="font-family:'Outfit'; margin-bottom:16px;">Allocation History & Requests</h2>
        
        <h3 style="font-size:15px; margin-bottom:12px; color:var(--secondary);">Pending Transfer Requests</h3>
        <div class="list-feed" id="transfer-requests-list" style="margin-bottom: 24px;">
          <!-- Populated dynamically -->
        </div>

        <h3 style="font-size:15px; margin-bottom:12px; color:var(--text-secondary);">History Log</h3>
        <div class="table-wrapper">
          <table class="custom-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Employee</th>
                <th>Allocated At</th>
                <th>Condition</th>
              </tr>
            </thead>
            <tbody>
              ${allocations.map(al => {
                const a = assets.find(item => item.id === al.asset_id);
                const u = users.find(item => item.id === al.user_id);
                return `
                  <tr>
                    <td><strong>${a ? a.tag : 'Deleted'}</strong></td>
                    <td>${u ? u.name : 'Unknown'}</td>
                    <td>${al.allocated_at}</td>
                    <td>${al.condition_notes}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const assetSelect = document.getElementById('flow-asset-select');
  const ruleInfo = document.getElementById('allocation-rule-info');
  const actionArea = document.getElementById('allocation-action-area');
  const fromGroup = document.getElementById('from-employee-group');
  const fromEmp = document.getElementById('flow-from-emp');
  const submitBtn = document.getElementById('btn-flow-submit');

  const updateTransfersList = () => {
    const list = document.getElementById('transfer-requests-list');
    const pendingTrans = transfers.filter(t => t.status === 'pending');
    if (!pendingTrans.length) {
      list.innerHTML = `<p style="color:var(--text-muted); font-size:13px;">No pending transfer requests.</p>`;
      return;
    }
    list.innerHTML = pendingTrans.map(t => {
      const a = assets.find(item => item.id === t.asset_id);
      const fromU = users.find(item => item.id === t.from_user_id);
      const toU = users.find(item => item.id === t.to_user_id);
      return `
        <div class="feed-item" style="flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; width:100%;">
            <strong>${a ? a.tag : 'Asset'} - ${a ? a.name : 'Asset'}</strong>
            <span class="badge badge-allocated">Pending</span>
          </div>
          <p style="font-size:12px; color:var(--text-secondary);">
            Transfer from <strong>${fromU ? fromU.name : 'Unknown'}</strong> to <strong>${toU ? toU.name : 'Unknown'}</strong>
            <br>Reason: "${t.reason}"
          </p>
          ${state.currentUser.role === 'admin' ? `
            <div style="display:flex; gap:8px; margin-top:4px;">
              <button class="btn btn-primary" onclick="approveTransfer(${t.id})" style="padding:4px 8px; font-size:11px;">Approve</button>
              <button class="btn btn-danger" onclick="rejectTransfer(${t.id})" style="padding:4px 8px; font-size:11px;">Reject</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  };

  updateTransfersList();

  assetSelect.onchange = (e) => {
    selectedAssetId = parseInt(e.target.value);
    if (!selectedAssetId) {
      ruleInfo.classList.add('hidden');
      actionArea.classList.add('hidden');
      return;
    }

    const asset = assets.find(a => a.id === selectedAssetId);
    ruleInfo.classList.remove('hidden');
    actionArea.classList.remove('hidden');

    if (asset.status === 'allocated') {
      // Find current user allocation
      const currentAlloc = allocations.find(al => al.asset_id === asset.id && al.returned_at === null);
      const allocUser = currentAlloc ? users.find(u => u.id === currentAlloc.user_id) : null;
      
      ruleInfo.style.background = 'var(--danger-bg)';
      ruleInfo.style.border = '1px solid var(--danger)';
      ruleInfo.innerHTML = `
        <span style="color:#fda4af;">⚡ <strong>Rule Block:</strong> Asset "${asset.name}" is already allocated to <strong>${allocUser ? allocUser.name : 'another employee'}</strong>. Direct re-allocation is blocked. Fill the transfer request form below instead.</span>
      `;
      fromGroup.style.display = 'block';
      fromEmp.value = allocUser ? allocUser.name : 'Assigned Employee';
      submitBtn.innerText = 'Submit Transfer Request';
    } else if (asset.status === 'maintenance') {
      ruleInfo.style.background = 'var(--warning-bg)';
      ruleInfo.style.border = '1px solid var(--warning)';
      ruleInfo.innerHTML = `
        <span style="color:#fde047;">⚠️ Asset "${asset.name}" is currently under maintenance and cannot be allocated.</span>
      `;
      actionArea.classList.add('hidden');
    } else {
      ruleInfo.style.background = 'var(--success-bg)';
      ruleInfo.style.border = '1px solid var(--success)';
      ruleInfo.innerHTML = `
        <span style="color:#a7f3d0;">✓ Asset is Available. You can proceed with direct allocation assignment.</span>
      `;
      fromGroup.style.display = 'none';
      submitBtn.innerText = 'Confirm Allocation';
    }
  };

  document.getElementById('allocation-flow-form').onsubmit = (e) => {
    e.preventDefault();
    const toUserId = parseInt(document.getElementById('flow-to-emp').value);
    const reason = document.getElementById('flow-reason').value;
    const asset = assets.find(a => a.id === selectedAssetId);

    if (asset.status === 'allocated') {
      // Create transfer request
      const currentAlloc = allocations.find(al => al.asset_id === asset.id && al.returned_at === null);
      const fromUserId = currentAlloc ? currentAlloc.user_id : state.currentUser.id;

      const allTransfers = DB.get('transfer_requests') || [];
      const newRequest = {
        id: allTransfers.length ? Math.max(...allTransfers.map(t => t.id)) + 1 : 1,
        asset_id: selectedAssetId,
        from_user_id: fromUserId,
        to_user_id: toUserId,
        reason,
        status: 'pending'
      };
      allTransfers.push(newRequest);
      DB.set('transfer_requests', allTransfers);
      logActivity('assignment', `Transfer request submitted for ${asset.tag} to ${users.find(u => u.id === toUserId).name}`);
      alert('Asset is already allocated! Transfer request has been submitted to administrator for approval.');
    } else {
      // Direct Allocation
      const allAllocations = DB.get('allocations') || [];
      const newAlloc = {
        id: allAllocations.length ? Math.max(...allAllocations.map(al => al.id)) + 1 : 1,
        asset_id: selectedAssetId,
        user_id: toUserId,
        allocated_at: new Date().toISOString().split('T')[0],
        returned_at: null,
        condition_notes: reason
      };
      allAllocations.push(newAlloc);
      DB.set('allocations', allAllocations);

      // Update asset status
      const allAssets = DB.get('assets') || [];
      const updatedAssets = allAssets.map(a => a.id === selectedAssetId ? { ...a, status: 'allocated' } : a);
      DB.set('assets', updatedAssets);

      logActivity('assignment', `Asset ${asset.tag} directly allocated to ${users.find(u => u.id === toUserId).name}`);
      alert('Asset allocated successfully.');
    }

    renderAllocationTransfer(container);
  };

  window.approveTransfer = (id) => {
    let allTransfers = DB.get('transfer_requests') || [];
    const transfer = allTransfers.find(t => t.id === id);
    if (!transfer) return;

    // Resolve old allocation
    let allAllocations = DB.get('allocations') || [];
    allAllocations = allAllocations.map(al => al.asset_id === transfer.asset_id && al.returned_at === null ? { ...al, returned_at: new Date().toISOString().split('T')[0] } : al);

    // Create new allocation
    const newAlloc = {
      id: allAllocations.length ? Math.max(...allAllocations.map(al => al.id)) + 1 : 1,
      asset_id: transfer.asset_id,
      user_id: transfer.to_user_id,
      allocated_at: new Date().toISOString().split('T')[0],
      returned_at: null,
      condition_notes: `Approved Transfer: ${transfer.reason}`
    };
    allAllocations.push(newAlloc);
    DB.set('allocations', allAllocations);

    // Update status
    transfer.status = 'approved';
    DB.set('transfer_requests', allTransfers);

    const assetTag = assets.find(a => a.id === transfer.asset_id)?.tag;
    logActivity('assignment', `Transfer request approved for ${assetTag}`);
    renderAllocationTransfer(container);
  };

  window.rejectTransfer = (id) => {
    let allTransfers = DB.get('transfer_requests') || [];
    allTransfers = allTransfers.map(t => t.id === id ? { ...t, status: 'rejected' } : t);
    DB.set('transfer_requests', allTransfers);
    logActivity('assignment', `Transfer request rejected`);
    renderAllocationTransfer(container);
  };
}

// 5. Resource Booking Screen (Conflict Detection)
function renderResourceBooking(container) {
  const bookings = DB.get('bookings') || [];
  const users = DB.get('users') || [];
  const resources = ['Conference room 22', 'HQ Projector Set', 'Developer Sandbox Space'];
  
  let selectedResource = resources[0];

  const updateBookingsVisualizer = () => {
    const visualizer = document.getElementById('bookings-visualizer-container');
    const filtered = bookings.filter(b => b.resource_id === selectedResource && b.status === 'confirmed');

    // Hour slots from 9:00 to 13:00 (4 hours)
    const slotHeight = 60; // 60px per hour
    visualizer.innerHTML = `
      <div class="time-col">
        <div>9:00 AM</div>
        <div>10:00 AM</div>
        <div>11:00 AM</div>
        <div>12:00 PM</div>
        <div>1:00 PM</div>
      </div>
      <div class="slots-col" id="slots-area">
        ${filtered.map(b => {
          const [startH, startM] = b.start_time.split(':').map(Number);
          const [endH, endM] = b.end_time.split(':').map(Number);
          
          const startOffsetMinutes = (startH - 9) * 60 + startM;
          const durationMinutes = (endH - startH) * 60 + (endM - startM);
          
          // Scaled offset positions
          const topPos = (startOffsetMinutes / 240) * 310;
          const heightPos = (durationMinutes / 240) * 310;
          const uName = users.find(u => u.id === b.user_id)?.name || 'Employee';

          return `
            <div class="booking-slot" style="top:${topPos}px; height:${heightPos}px;">
              <strong>Booked Slot</strong>
              <span>${b.start_time} - ${b.end_time} (${uName})</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  container.innerHTML = `
    <div class="glass-card">
      <h2 style="font-family:'Outfit'; margin-bottom:16px;">Hourly Resource Slot Booking (9:00 AM – 1:00 PM)</h2>
      
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; align-items:start;">
        <div>
          <div class="form-group">
            <label for="resource-select">Select Resource Space</label>
            <select id="resource-select" class="form-control">
              ${resources.map(r => `<option value="${r}">${r}</option>`).join('')}
            </select>
          </div>

          <form id="booking-form" style="margin-top:20px;">
            <div class="form-group">
              <label for="book-start">Start Time (9:00 - 13:00)</label>
              <input type="time" id="book-start" min="09:00" max="13:00" step="1800" required class="form-control">
            </div>
            <div class="form-group">
              <label for="book-end">End Time (9:00 - 13:00)</label>
              <input type="time" id="book-end" min="09:00" max="13:00" step="1800" required class="form-control">
            </div>
            <button type="submit" class="btn btn-primary btn-block">Confirm Reservation</button>
          </form>

          <div id="booking-conflict-alert" class="hidden alert-banner" style="margin-top:20px;">
            <span id="conflict-msg" style="color:#fda4af;"></span>
          </div>
        </div>

        <div>
          <h3 style="font-size:15px; margin-bottom:12px;">Active Reservations Layout</h3>
          <div class="schedule-container" id="bookings-visualizer-container">
            <!-- Rendered dynamically -->
          </div>
        </div>
      </div>
    </div>
  `;

  updateBookingsVisualizer();

  const rSelect = document.getElementById('resource-select');
  rSelect.onchange = (e) => {
    selectedResource = e.target.value;
    updateBookingsVisualizer();
  };

  document.getElementById('booking-form').onsubmit = (e) => {
    e.preventDefault();
    const start = document.getElementById('book-start').value;
    const end = document.getElementById('book-end').value;
    const alertBox = document.getElementById('booking-conflict-alert');
    const alertMsg = document.getElementById('conflict-msg');

    alertBox.classList.add('hidden');

    // 1. Hours boundary validation
    if (start < '09:00' || end > '13:00' || start >= end) {
      alertBox.classList.remove('hidden');
      alertMsg.innerText = 'Error: Reservation slots must be between 09:00 AM and 01:00 PM.';
      return;
    }

    // 2. Conflict Detection Logic
    const existing = bookings.filter(b => b.resource_id === selectedResource && b.status === 'confirmed');
    const conflict = existing.find(b => {
      // overlap condition: start1 < end2 && start2 < end1
      return start < b.end_time && b.start_time < end;
    });

    if (conflict) {
      alertBox.classList.remove('hidden');
      alertMsg.innerText = `Conflict detected: Requested ${start}-${end} overlaps with confirmed booking (${conflict.start_time}-${conflict.end_time})`;
      
      // Temporary UI effect
      const visualizer = document.getElementById('bookings-visualizer-container');
      visualizer.classList.add('shake-effect');
      setTimeout(() => visualizer.classList.remove('shake-effect'), 500);
      return;
    }

    // Create Booking
    const allBookings = DB.get('bookings') || [];
    const newBooking = {
      id: allBookings.length ? Math.max(...allBookings.map(b => b.id)) + 1 : 1,
      resource_id: selectedResource,
      user_id: state.currentUser.id,
      start_time: start,
      end_time: end,
      status: 'confirmed'
    };
    allBookings.push(newBooking);
    DB.set('bookings', allBookings);
    logActivity('booking', `Booking confirmed for ${selectedResource} (${start}-${end})`);
    
    alert('Reservation slot secured successfully.');
    renderResourceBooking(container);
  };
}

// 6. Maintenance Management Component (Kanban Board)
function renderMaintenance(container) {
  const tickets = DB.get('maintenance_tickets') || [];
  const assets = DB.get('assets') || [];

  const columns = ['pending', 'approved', 'in_progress', 'resolved'];

  const renderKanban = () => {
    return columns.map(col => {
      const colTickets = tickets.filter(t => t.status === col);
      return `
        <div class="kanban-column">
          <div class="kanban-header">
            <span>${col.replace('_', ' ').toUpperCase()}</span>
            <span class="count">${colTickets.length}</span>
          </div>
          <div class="kanban-cards" data-status="${col}" ondragover="allowDrop(event)" ondrop="dropTicket(event, '${col}')">
            ${colTickets.map(t => {
              const a = assets.find(item => item.id === t.asset_id);
              return `
                <div class="kanban-card" draggable="true" ondragstart="dragTicket(event, ${t.id})">
                  <h4>${a ? a.name : 'Unknown Asset'}</h4>
                  <p>${t.issue}</p>
                  <div class="meta">
                    <span>${a ? a.tag : ''}</span>
                    <span>${t.technician}</span>
                  </div>
                  
                  <!-- Quick actions for non-drag systems -->
                  <div style="margin-top:12px; display:flex; justify-content:flex-end; gap:6px;">
                    ${col === 'pending' ? `<button class="btn btn-primary" onclick="updateTicketStatus(${t.id}, 'approved')" style="padding:4px 8px; font-size:10px;">Approve</button>` : ''}
                    ${col === 'approved' ? `<button class="btn btn-secondary" onclick="updateTicketStatus(${t.id}, 'in_progress')" style="padding:4px 8px; font-size:10px;">Start</button>` : ''}
                    ${col === 'in_progress' ? `<button class="btn btn-primary" onclick="updateTicketStatus(${t.id}, 'resolved')" style="padding:4px 8px; font-size:10px;">Resolve</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  };

  container.innerHTML = `
    <div class="glass-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
        <h2 style="font-family:'Outfit';">Maintenance Kanban Board</h2>
        <button class="btn btn-primary" onclick="showRaiseTicketModal()">+ Report Issue</button>
      </div>

      <p style="font-size:13px; color:var(--text-secondary); margin-bottom: 20px;">
        💡 <strong>Rules:</strong> Approving a maintenance card automatically moves the asset status to <strong>"under maintenance"</strong>. Resolving returning it back to <strong>"available"</strong>.
      </p>

      <div class="kanban-board">
        ${renderKanban()}
      </div>
    </div>

    <!-- Issue Modal Overlay -->
    <div id="maintenance-modal" class="hidden" style="position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:200;">
      <div class="glass-card" style="width:100%; max-width:480px; background:var(--bg-secondary);">
        <h3 style="margin-bottom:20px; font-family:'Outfit';">Report Maintenance Issue</h3>
        <form id="maintenance-form">
          <div class="form-group">
            <label for="maint-asset">Asset</label>
            <select id="maint-asset" class="form-control">
              ${assets.map(a => `<option value="${a.id}">${a.tag} - ${a.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="maint-issue">Issue Description</label>
            <textarea id="maint-issue" required rows="3" class="form-control" placeholder="Describe the malfunction..."></textarea>
          </div>
          <div class="form-group">
            <label for="maint-tech">Assigned Tech Team</label>
            <input type="text" id="maint-tech" required class="form-control" placeholder="e.g. Technician Group B">
          </div>
          <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
            <button type="button" class="btn btn-secondary" onclick="closeMaintModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">File Ticket</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Submit new ticket
  document.getElementById('maintenance-form').onsubmit = (e) => {
    e.preventDefault();
    const assetId = parseInt(document.getElementById('maint-asset').value);
    const issue = document.getElementById('maint-issue').value;
    const technician = document.getElementById('maint-tech').value;

    const allTickets = DB.get('maintenance_tickets') || [];
    const newTicket = {
      id: allTickets.length ? Math.max(...allTickets.map(t => t.id)) + 1 : 1,
      asset_id: assetId,
      issue,
      status: 'pending',
      technician
    };
    allTickets.push(newTicket);
    DB.set('maintenance_tickets', allTickets);
    logActivity('maintenance', `Issue reported for asset: ${assets.find(a => a.id === assetId)?.tag}`);

    closeMaintModal();
    renderMaintenance(container);
  };

  // Drag and Drop support
  window.allowDrop = (ev) => {
    ev.preventDefault();
  };

  window.dragTicket = (ev, ticketId) => {
    ev.dataTransfer.setData("text", ticketId);
  };

  window.dropTicket = (ev, status) => {
    ev.preventDefault();
    const ticketId = parseInt(ev.dataTransfer.getData("text"));
    window.updateTicketStatus(ticketId, status);
  };

  window.updateTicketStatus = (ticketId, nextStatus) => {
    let allTickets = DB.get('maintenance_tickets') || [];
    const ticket = allTickets.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.status = nextStatus;
    DB.set('maintenance_tickets', allTickets);

    // Business Logic updates on assets:
    const allAssets = DB.get('assets') || [];
    const asset = allAssets.find(a => a.id === ticket.asset_id);
    if (asset) {
      if (nextStatus === 'approved') {
        asset.status = 'maintenance';
        logActivity('maintenance', `Asset ${asset.tag} status updated to: under maintenance`);
      } else if (nextStatus === 'resolved') {
        asset.status = 'available';
        logActivity('maintenance', `Asset ${asset.tag} status updated to: available`);
      }
      DB.set('assets', allAssets);
    }

    renderMaintenance(container);
  };
}

window.showRaiseTicketModal = () => {
  document.getElementById('maintenance-modal').classList.remove('hidden');
};
window.closeMaintModal = () => {
  document.getElementById('maintenance-modal').classList.add('hidden');
};

// 7. Reports & Analytics Component
function renderReports(container) {
  const assets = DB.get('assets') || [];
  const depts = DB.get('departments') || [];

  // Compute stats: Utilization count by department
  const usageStats = depts.map(d => {
    const total = assets.filter(a => a.department_id === d.id).length;
    const allocated = assets.filter(a => a.department_id === d.id && a.status === 'allocated').length;
    const utilizationPercent = total ? Math.round((allocated / total) * 100) : 0;
    return { name: d.name, percent: utilizationPercent };
  });

  container.innerHTML = `
    <div class="glass-card" style="margin-bottom:24px;">
      <h2 style="font-family:'Outfit'; margin-bottom:16px;">System Utilization by Department</h2>
      <div class="analytics-chart-container">
        ${usageStats.map(stat => `
          <div class="chart-bar-wrapper">
            <div style="font-size:12px; margin-bottom:8px; font-weight:600;">${stat.percent}%</div>
            <div class="chart-bar" style="height:${stat.percent}%;"></div>
            <span class="chart-label">${stat.name}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
      <div class="glass-card">
        <h3 style="font-family:'Outfit'; margin-bottom:12px;">Top Performing Assets</h3>
        <div class="table-wrapper">
          <table class="custom-table" style="font-size:13px;">
            <thead>
              <tr>
                <th>Asset Tag</th>
                <th>Reservations Count</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>AF-0012</strong></td>
                <td>18 Bookings</td>
                <td><span class="badge badge-allocated">allocated</span></td>
              </tr>
              <tr>
                <td><strong>AF-0031</strong></td>
                <td>12 Bookings</td>
                <td><span class="badge badge-available">available</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="glass-card">
        <h3 style="font-family:'Outfit'; margin-bottom:12px;">Maintenance & Health Overview</h3>
        <div class="form-group" style="margin-top:16px;">
          <label>Average Repair Cycle Duration</label>
          <div style="font-size:20px; font-weight:700; color:var(--warning); margin-top:4px;">1.8 Days</div>
        </div>
        <div class="form-group">
          <label>Preventive Maintenance Compliance</label>
          <div style="font-size:20px; font-weight:700; color:var(--success); margin-top:4px;">98.4%</div>
        </div>
      </div>
    </div>
  `;
}

// 8. Asset Audit Screen
function renderAudit(container) {
  const depts = DB.get('departments') || [];
  const assets = DB.get('assets') || [];
  
  const currentAudit = DB.get('audit_cycles')?.[0];
  const auditItems = DB.get('audit_items') || [];

  const updateVerification = (assetId, nextStatus) => {
    let items = DB.get('audit_items') || [];
    const item = items.find(i => i.asset_id === assetId && i.audit_cycle_id === currentAudit.id);
    if (item) {
      item.verification_status = nextStatus;
      DB.set('audit_items', items);
    }
    renderAudit(container);
  };

  window.changeAuditVerification = (assetId, nextStatus) => {
    updateVerification(assetId, nextStatus);
  };

  const getDiscrepancyReport = () => {
    const missing = auditItems.filter(i => i.verification_status === 'missing').length;
    const damaged = auditItems.filter(i => i.verification_status === 'damaged').length;
    if (missing === 0 && damaged === 0) {
      return `<p style="color:var(--success); font-size:13px;">✓ All items verified successfully. No discrepancies flagged.</p>`;
    }
    return `
      <div style="background:var(--danger-bg); padding:16px; border-radius:8px; border:1px solid var(--danger);">
        <h4 style="color:#fda4af; font-size:14px; margin-bottom:8px;">⚠️ Auto-Generated Discrepancy Report</h4>
        <p style="font-size:12px; color:var(--text-secondary);">
          Found <strong>${missing} missing</strong> and <strong>${damaged} damaged</strong> asset(s) needing resolution.
        </p>
      </div>
    `;
  };

  window.closeAuditCycle = () => {
    let cycles = DB.get('audit_cycles') || [];
    if (cycles.length) {
      cycles[0].status = 'closed';
      DB.set('audit_cycles', cycles);
      logActivity('audit', 'Audit cycle closed and reports finalized');
      alert('Audit cycle successfully closed.');
    }
    renderAudit(container);
  };

  if (!currentAudit || currentAudit.status === 'closed') {
    container.innerHTML = `
      <div class="glass-card text-center" style="padding:40px;">
        <h3>No Open Audit Cycles</h3>
        <p style="margin:12px 0 20px 0; color:var(--text-secondary);">All department audits are fully compliant and closed.</p>
        ${state.currentUser.role === 'admin' ? `
          <button class="btn btn-primary" onclick="initiateAuditCycle()">Start New Audit Cycle</button>
        ` : ''}
      </div>
    `;
    return;
  }

  const dept = depts.find(d => d.id === currentAudit.department_id);

  container.innerHTML = `
    <div class="glass-card" style="margin-bottom:24px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
        <div>
          <h2 style="font-family:'Outfit';">Department Asset Audit</h2>
          <span style="font-size:13px; color:var(--text-secondary);">Cycle Target: <strong>${dept ? dept.name : 'Engineering'}</strong> (${currentAudit.date_range})</span>
        </div>
        <button class="btn btn-danger" onclick="closeAuditCycle()">Close Audit Cycle</button>
      </div>

      <div class="table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Location</th>
              <th>Audit Status</th>
              <th>Action Checklist</th>
            </tr>
          </thead>
          <tbody>
            ${auditItems.map(item => {
              const a = assets.find(x => x.id === item.asset_id);
              return `
                <tr>
                  <td><strong>${a ? a.tag : ''}</strong> - ${a ? a.name : ''}</td>
                  <td>${a ? a.location : ''}</td>
                  <td>
                    <span class="badge badge-${item.verification_status === 'verified' ? 'available' : item.verification_status === 'missing' ? 'allocated' : 'maintenance'}">
                      ${item.verification_status}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button class="btn btn-secondary" onclick="changeAuditVerification(${item.asset_id}, 'verified')" style="padding:4px 8px; font-size:11px;">Verify</button>
                      <button class="btn btn-secondary" onclick="changeAuditVerification(${item.asset_id}, 'missing')" style="padding:4px 8px; font-size:11px;">Flag Missing</button>
                      <button class="btn btn-secondary" onclick="changeAuditVerification(${item.asset_id}, 'damaged')" style="padding:4px 8px; font-size:11px;">Flag Damaged</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="glass-card">
      <h3 style="font-family:'Outfit'; margin-bottom:12px;">Discrepancy & Closeout</h3>
      ${getDiscrepancyReport()}
    </div>
  `;

  window.initiateAuditCycle = () => {
    const newCycle = [
      { id: 1, department_id: 1, date_range: '2026-07-12 to 2026-07-26', auditors: 'Alex Rivera', status: 'open' }
    ];
    DB.set('audit_cycles', newCycle);
    
    const newItems = assets.map((a, index) => ({
      id: index + 1,
      audit_cycle_id: 1,
      asset_id: a.id,
      verification_status: 'verified'
    }));
    DB.set('audit_items', newItems);
    logActivity('audit', 'New audit cycle started');
    renderAudit(container);
  };
}

// 9. Activity Logs Screen
function renderActivityLogs(container) {
  const logs = DB.get('activity_logs') || [];

  container.innerHTML = `
    <div class="glass-card">
      <h2 style="font-family:'Outfit'; margin-bottom:20px;">System Activity Logs & Flags</h2>
      <div class="list-feed">
        ${logs.map(l => `
          <div class="feed-item">
            <div class="feed-indicator ${l.type === 'assignment' ? 'primary' : l.type === 'maintenance' ? 'warning' : 'success'}"></div>
            <div class="feed-content" style="display:flex; justify-content:space-between; width:100%; align-items:center;">
              <div>
                <p>${l.message}</p>
                <span class="feed-time">${l.timestamp}</span>
              </div>
              <span class="badge badge-available" style="font-size:10px;">${l.type}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Sidebar Navigation click router
document.querySelectorAll('.nav-link').forEach(link => {
  link.onclick = (e) => {
    e.preventDefault();
    const screen = link.getAttribute('data-screen');
    navigateTo(screen);

    // Auto-close navigation sidebar drawer on mobile devices
    document.getElementById('sidebar').classList.remove('open');
  };
});

// Mobile menu toggle
document.getElementById('menu-toggle').onclick = () => {
  document.getElementById('sidebar').classList.add('open');
};

// Logout flow
document.getElementById('btn-logout').onclick = () => {
  sessionStorage.removeItem('assetflow_session');
  location.reload();
};

// Initialize Application
DB.init();
checkAuthentication();

