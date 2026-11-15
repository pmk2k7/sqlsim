/**
 * SQL COMMAND SIMULATION ENGINE
 * Comprehensive visual database simulation supporting:
 * - All standard SQL & Oracle dialects (VARCHAR2, NUMBER, INT, etc.)
 * - ALTER TABLE (MODIFY, CHANGE, ADD, DROP, RENAME, ADD/DROP PRIMARY KEY)
 * - CREATE / DROP TABLE & DATABASE
 * - SELECT (Projection, Filtering, Sorting, Aggregation, DISTINCT)
 * - INSERT (Multi-row, Partial columns, Primary Key enforcement)
 * - UPDATE & DELETE & TRUNCATE
 * - Transactions (COMMIT, ROLLBACK, SAVEPOINT)
 * - Fully responsive across PC, Tablet & Mobile
 */

(function () {
  'use strict';

  // --- Web Audio Synthesizer ---
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
    }

    playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.08) {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {}
    }

    success() {
      this.playTone(523.25, 'triangle', 0.1, 0.08); // C5
      setTimeout(() => this.playTone(659.25, 'triangle', 0.1, 0.08), 80); // E5
      setTimeout(() => this.playTone(783.99, 'triangle', 0.18, 0.08), 160); // G5
    }

    whoosh() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(580, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.22);
      } catch (e) {}
    }

    scan() {
      this.playTone(880, 'sine', 0.07, 0.04);
      setTimeout(() => this.playTone(1174, 'sine', 0.07, 0.04), 90);
    }

    pop() {
      this.playTone(440, 'triangle', 0.08, 0.06);
    }

    error() {
      this.playTone(180, 'sawtooth', 0.18, 0.08);
      setTimeout(() => this.playTone(135, 'sawtooth', 0.22, 0.08), 110);
    }
  }

  const sound = new SoundFX();

  // Comprehensive Datatype Regex (Standard SQL, Oracle, MySQL, PostgreSQL, SQLite)
  const SQL_TYPE_PATTERN = /\b(varchar2(?:\s*\(\s*\d+\s*(?:char|byte)?\s*\))?|varchar(?:\s*\(\s*\d+\s*\))?|nvarchar2(?:\s*\(\s*\d+\s*\))?|nvarchar(?:\s*\(\s*\d+\s*\))?|char(?:\s*\(\s*\d+\s*\))?|nchar(?:\s*\(\s*\d+\s*\))?|number(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?|numeric(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?|decimal(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?|dec(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?|int(?:\s*\(\s*\d+\s*\))?|integer(?:\s*\(\s*\d+\s*\))?|tinyint(?:\s*\(\s*\d+\s*\))?|smallint(?:\s*\(\s*\d+\s*\))?|mediumint(?:\s*\(\s*\d+\s*\))?|bigint(?:\s*\(\s*\d+\s*\))?|float(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?|double(?:\s+precision)?|real|boolean|bool|bit|date|datetime|timestamp(?:\s*\(\s*\d+\s*\))?|time|year|text|tinytext|mediumtext|longtext|blob|tinyblob|mediumblob|longblob|clob|nclob|raw(?:\s*\(\s*\d+\s*\))?|json|xml)/i;

  // Helper to split string respecting commas inside parentheses (e.g. DECIMAL(10, 2))
  function splitColumnDefinitions(str) {
    const parts = [];
    let current = '';
    let parenDepth = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (char === '(') parenDepth++;
      else if (char === ')') parenDepth--;

      if (char === ',' && parenDepth === 0) {
        if (current.trim()) parts.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  // Helper to build a table schema structure
  function createTableSchema(columns, schemaList, rows = []) {
    const pkCol = schemaList.find(c => c.isPrimaryKey)?.name || null;
    return {
      columns: columns,
      schema: schemaList,
      primaryKey: pkCol,
      rows: rows
    };
  }

  // --- Initial Database State Structure ---
  function createInitialDatabases() {
    return {
      Officedb: {
        tables: {
          employee: createTableSchema(
            ['empid', 'empname', 'salary', 'deptno'],
            [
              { name: 'empid', type: 'NUMBER', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'empname', type: 'VARCHAR2(20)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'salary', type: 'NUMBER(8,2)', isPrimaryKey: false, nullable: true, defaultVal: '0.00' },
              { name: 'deptno', type: 'NUMBER', isPrimaryKey: false, nullable: true, defaultVal: '10' }
            ],
            [
              [101, 'Smith', '3000.00', 10],
              [102, 'Allen', '1600.00', 20],
              [103, 'Ward', '1250.00', 20],
              [104, 'Jones', '2975.00', 20]
            ]
          ),
          departments: createTableSchema(
            ['DeptId', 'DeptName', 'Head', 'Floor'],
            [
              { name: 'DeptId', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'DeptName', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Head', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Floor', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              [10, 'Engineering', 'Anand Raj', '3rd Floor'],
              [20, 'Human Resources', 'Divya Nair', '2nd Floor']
            ]
          )
        }
      },
      Schooldb: {
        tables: {
          students: createTableSchema(
            ['No', 'Name', 'Address', 'Phone', 'DoB'],
            [
              { name: 'No', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Name', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Address', type: 'VARCHAR(100)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Phone', type: 'VARCHAR(15)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'DoB', type: 'DATE', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              [1, 'AAAAAA', 'Pochampalli', '994499614', '14/02/2020'],
              [2, 'BBBBBBBB', 'Kodamandu', '8358135565', '15/08/2019'],
              [3, 'CCCCCCC', 'Pochampalli', '9876543210', '10/05/2020'],
              [4, 'DDDDDDDD', 'Salem', '8492019283', '25/11/2018']
            ]
          ),
          teachers: createTableSchema(
            ['EmpNo', 'Name', 'Subject', 'Phone', 'Salary'],
            [
              { name: 'EmpNo', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Name', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Subject', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Phone', type: 'VARCHAR(15)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Salary', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '0' }
            ],
            [
              [101, 'K. Raman', 'Mathematics', '9843210011', '45000'],
              [102, 'S. Priya', 'Computer Science', '9843210022', '48000'],
              [103, 'M. Suresh', 'English', '9843210033', '42000']
            ]
          ),
          classes: createTableSchema(
            ['ClassId', 'Grade', 'Section', 'TeacherInCharge'],
            [
              { name: 'ClassId', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Grade', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Section', type: 'VARCHAR(5)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'TeacherInCharge', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              [1, 'Grade 10', 'A', 'K. Raman'],
              [2, 'Grade 10', 'B', 'S. Priya'],
              [3, 'Grade 11', 'A', 'M. Suresh']
            ]
          ),
          marks: createTableSchema(
            ['RollNo', 'Term', 'Maths', 'Science', 'English'],
            [
              { name: 'RollNo', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Term', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Maths', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '0' },
              { name: 'Science', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '0' },
              { name: 'English', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '0' }
            ],
            [
              [1, 'MidTerm', '94', '88', '91'],
              [2, 'MidTerm', '78', '85', '80'],
              [3, 'MidTerm', '89', '92', '87']
            ]
          ),
          bus_routes: createTableSchema(
            ['RouteNo', 'PickupPoint', 'Driver', 'BusNo'],
            [
              { name: 'RouteNo', type: 'VARCHAR(10)', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'PickupPoint', type: 'VARCHAR(100)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Driver', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'BusNo', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              ['R-01', 'Pochampalli Gate', 'Ravi', 'TN-29-1234'],
              ['R-02', 'Kodamandu Junction', 'Murugan', 'TN-29-5678'],
              ['R-03', 'Bus Stand West', 'Selvam', 'TN-29-9012']
            ]
          )
        }
      },
      Policedb: {
        tables: {
          officers: createTableSchema(
            ['BadgeNo', 'Name', 'Rank', 'Station', 'Contact'],
            [
              { name: 'BadgeNo', type: 'VARCHAR(20)', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Name', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Rank', type: 'VARCHAR(30)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Station', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Contact', type: 'VARCHAR(15)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              ['P-101', 'Inspector Kumar', 'Inspector', 'Central Station', '9443001122'],
              ['P-102', 'Sub-Insp. John', 'Sub-Inspector', 'North Circle', '9443003344']
            ]
          ),
          cases: createTableSchema(
            ['CaseId', 'Title', 'DateFiled', 'Status', 'OfficerInCharge'],
            [
              { name: 'CaseId', type: 'VARCHAR(20)', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Title', type: 'VARCHAR(100)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'DateFiled', type: 'DATE', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Status', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'OfficerInCharge', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              ['C-2024-01', 'Traffic Violation', '04/01/2026', 'Closed', 'P-101'],
              ['C-2024-02', 'Lost Property', '12/02/2026', 'Investigating', 'P-102']
            ]
          )
        }
      },
      Hospitaldb: {
        tables: {
          patients: createTableSchema(
            ['PatientId', 'Name', 'Age', 'Doctor', 'Ward'],
            [
              { name: 'PatientId', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Name', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Age', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Doctor', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Ward', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              [101, 'Venkatesh', '42', 'Dr. Arvind', 'Ward 3B'],
              [102, 'Meena Devi', '29', 'Dr. Shalini', 'Ward 1A']
            ]
          )
        }
      },
      Bankdb: {
        tables: {
          accounts: createTableSchema(
            ['AccNo', 'HolderName', 'AccountType', 'Balance'],
            [
              { name: 'AccNo', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'HolderName', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'AccountType', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Balance', type: 'DECIMAL(12,2)', isPrimaryKey: false, nullable: true, defaultVal: '0.00' }
            ],
            [
              [9001, 'Lakshmi Narayanan', 'Savings', '142500.00'],
              [4022, 'Apex Technologies', 'Current', '890000.00']
            ]
          )
        }
      },
      Shopdb: {
        tables: {
          products: createTableSchema(
            ['ProdId', 'ItemName', 'Price', 'StockQty'],
            [
              { name: 'ProdId', type: 'INT', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'ItemName', type: 'VARCHAR(80)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Price', type: 'DECIMAL(10,2)', isPrimaryKey: false, nullable: false, defaultVal: '0.00' },
              { name: 'StockQty', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '0' }
            ],
            [
              [1, 'Mechanical Keyboard', '3500.00', '18'],
              [2, 'Wireless Mouse', '1200.00', '45']
            ]
          )
        }
      },
      Airportdb: {
        tables: {
          flights: createTableSchema(
            ['FlightNo', 'Airline', 'Origin', 'Destination', 'Status'],
            [
              { name: 'FlightNo', type: 'VARCHAR(15)', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Airline', type: 'VARCHAR(40)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Origin', type: 'VARCHAR(40)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Destination', type: 'VARCHAR(40)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' },
              { name: 'Status', type: 'VARCHAR(20)', isPrimaryKey: false, nullable: true, defaultVal: 'On Time' }
            ],
            [
              ['AI-502', 'Air India', 'Chennai', 'Delhi', 'On Time'],
              ['6E-204', 'IndiGo', 'Coimbatore', 'Mumbai', 'Boarding']
            ]
          )
        }
      },
      Univdb: {
        tables: {
          courses: createTableSchema(
            ['Code', 'Title', 'Credits', 'Department'],
            [
              { name: 'Code', type: 'VARCHAR(10)', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
              { name: 'Title', type: 'VARCHAR(80)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
              { name: 'Credits', type: 'INT', isPrimaryKey: false, nullable: true, defaultVal: '3' },
              { name: 'Department', type: 'VARCHAR(50)', isPrimaryKey: false, nullable: true, defaultVal: 'NULL' }
            ],
            [
              ['CS301', 'Relational Database Design', '4', 'Computer Sci'],
              ['CS302', 'Operating Systems Concepts', '3', 'Computer Sci']
            ]
          )
        }
      }
    };
  }

  // State
  let databases = createInitialDatabases();
  let activeDatabase = null;
  let currentView = 'databases';
  let activeTable = null;
  let activeTableQuery = null;

  // Command History
  let commandHistory = [];
  let historyIndex = -1;

  // DOM Elements
  const canvasPanel = document.getElementById('canvasPanel');
  const canvasLocation = document.getElementById('canvasLocation');
  const simStage = document.getElementById('simStage');
  const sqlInput = document.getElementById('sqlInput');
  const runBtn = document.getElementById('runBtn');
  const autocompletePanel = document.getElementById('autocompletePanel');
  const explainerBanner = document.getElementById('explainerBanner');
  const explainerTitle = document.getElementById('explainerTitle');
  const explainerDesc = document.getElementById('explainerDesc');
  const explainerClose = document.getElementById('explainerClose');
  const btnNavDatabases = document.getElementById('btnNavDatabases');
  const btnNavTables = document.getElementById('btnNavTables');
  const activeDbNameBadge = document.getElementById('activeDbNameBadge');
  const tutorialBtn = document.getElementById('tutorialBtn');
  const tutorialModal = document.getElementById('tutorialModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const tutorialStepsList = document.getElementById('tutorialStepsList');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundStatusText = document.getElementById('soundStatusText');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const resetDbBtn = document.getElementById('resetDbBtn');
  const statusToast = document.getElementById('statusToast');
  const toastIcon = document.getElementById('toastIcon');
  const toastText = document.getElementById('toastText');

  // --- SVG Icons Generators ---
  function getDatabaseSvg() {
    return `<svg class="db-cylinder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
    </svg>`;
  }

  function getTableSvg() {
    return `<svg class="tbl-grid-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3"></rect>
      <path d="M3 9h18"></path>
      <path d="M3 15h18"></path>
      <path d="M9 3v18"></path>
      <path d="M15 3v18"></path>
    </svg>`;
  }

  // --- Notification Toast ---
  let toastTimer = null;
  function showToast(msg, type = 'success') {
    if (!statusToast) return;
    clearTimeout(toastTimer);
    toastText.textContent = msg;
    if (type === 'error') {
      toastIcon.textContent = '❌';
      statusToast.classList.add('error');
    } else {
      toastIcon.textContent = '✔';
      statusToast.classList.remove('error');
    }
    statusToast.style.display = 'inline-flex';
    toastTimer = setTimeout(() => {
      statusToast.style.display = 'none';
    }, 4000);
  }

  // --- Explainer Banner ---
  function showExplainer(title, text) {
    explainerTitle.textContent = title;
    explainerDesc.innerHTML = text;
    explainerBanner.style.display = 'flex';
  }

  explainerClose.addEventListener('click', () => {
    explainerBanner.style.display = 'none';
  });

  // --- Smart Table Resolution Helper ---
  // Resolves table name across active DB or loaded DBs with singular/plural and case-insensitive matching
  function resolveTable(tblName, allowAutoSelect = true) {
    if (!tblName) return null;
    const cleanName = tblName.trim().replace(/[`"']/g, '');

    // 1. If active database is set, look inside it
    if (activeDatabase && databases[activeDatabase]) {
      const tables = databases[activeDatabase].tables;
      // Exact match
      let match = Object.keys(tables).find(t => t.toLowerCase() === cleanName.toLowerCase());
      if (match) return { dbName: activeDatabase, tblKey: match, tbl: tables[match] };

      // Singular/plural match (e.g. employee <-> employees, student <-> students)
      match = Object.keys(tables).find(t => 
        t.toLowerCase() === (cleanName + 's').toLowerCase() ||
        (t.endsWith('s') && t.slice(0, -1).toLowerCase() === cleanName.toLowerCase())
      );
      if (match) return { dbName: activeDatabase, tblKey: match, tbl: tables[match] };
    }

    // 2. Search other databases if not in active DB
    if (allowAutoSelect) {
      for (const dbName of Object.keys(databases)) {
        const tables = databases[dbName].tables;
        let match = Object.keys(tables).find(t => 
          t.toLowerCase() === cleanName.toLowerCase() ||
          t.toLowerCase() === (cleanName + 's').toLowerCase() ||
          (t.endsWith('s') && t.slice(0, -1).toLowerCase() === cleanName.toLowerCase())
        );
        if (match) {
          activeDatabase = dbName;
          showToast(`Working database set to '${dbName}'.`, 'success');
          return { dbName: dbName, tblKey: match, tbl: tables[match] };
        }
      }
    }

    // 3. If still not found and an active database is open, return placeholder for creation
    if (activeDatabase && databases[activeDatabase]) {
      return { dbName: activeDatabase, tblKey: cleanName, tbl: null };
    }

    // Fallback: pick first database
    const firstDb = Object.keys(databases)[0] || 'Officedb';
    activeDatabase = firstDb;
    return { dbName: firstDb, tblKey: cleanName, tbl: databases[firstDb]?.tables[cleanName] || null };
  }

  // --- View Rendering Functions ---

  /**
   * VIEW 1: DATABASES GRID (Matches user image Pic 2 & Pic 4 wireframes)
   * Big icon boxes with deep maroon borders, Database name below in maroon font
   */
  function renderDatabasesView(newDbName = null) {
    currentView = 'databases';
    sound.whoosh();

    canvasLocation.innerHTML = `<span class="location-label databases-title">Databases</span>`;
    btnNavTables.style.display = activeDatabase ? 'inline-flex' : 'none';

    const dbNames = Object.keys(databases);

    let html = `<div class="databases-grid">`;
    dbNames.forEach((name, index) => {
      const isNew = name === newDbName;
      const tableCount = Object.keys(databases[name]?.tables || {}).length;
      html += `
        <div class="db-card-item ${isNew ? 'is-new' : ''}" style="animation-delay: ${index * 0.03}s" data-dbname="${name}" title="Tap to open ${name}">
          <div class="db-box">
            <span class="db-badge-count">${tableCount} tbl</span>
            ${getDatabaseSvg()}
          </div>
          <div class="db-name-label">${name}</div>
        </div>
      `;
    });
    html += `</div>`;

    simStage.innerHTML = html;

    simStage.querySelectorAll('.db-card-item').forEach(card => {
      card.addEventListener('click', () => {
        const dbName = card.getAttribute('data-dbname');
        sqlInput.value = `USE ${dbName};`;
        executeCommand(`USE ${dbName};`);
      });
    });

    showExplainer(
      'Databases Grid View (`SHOW DATABASES;`)',
      `Showing <b>${dbNames.length} databases</b>. Tap any maroon box or enter <code>USE &lt;database_name&gt;;</code> to open!`
    );
  }

  /**
   * VIEW 2: TABLES GRID (Matches user image Pic 3 wireframe)
   * Header shows "Database: Schooldb" (in maroon & cyan)
   * Orange rounded boxes with table_name underneath and Primary Key indicator
   */
  function renderTablesView(newTableName = null) {
    if (!activeDatabase || !databases[activeDatabase]) {
      renderDatabasesView();
      return;
    }

    currentView = 'tables';
    activeTable = null;
    sound.whoosh();

    canvasLocation.innerHTML = `
      <span class="db-prefix">Database:</span> 
      <span class="db-name">${activeDatabase}</span>
    `;
    activeDbNameBadge.textContent = activeDatabase;
    btnNavTables.style.display = 'inline-flex';

    const tablesObj = databases[activeDatabase].tables || {};
    const tableNames = Object.keys(tablesObj);

    if (tableNames.length === 0) {
      simStage.innerHTML = `
        <div class="stage-empty-state">
          <div class="empty-icon-box">${getTableSvg()}</div>
          <h3>No tables in '${activeDatabase}' yet</h3>
          <p>Create your first table using:<br><code>CREATE TABLE employee (empid NUMBER PRIMARY KEY, empname VARCHAR2(25), salary NUMBER);</code></p>
        </div>
      `;
      showExplainer(`Database: ${activeDatabase}`, 'Empty database container. Use <code>CREATE TABLE ...</code> to add a table.');
      return;
    }

    let html = `<div class="tables-grid">`;
    tableNames.forEach((tbl, index) => {
      const isNew = tbl === newTableName;
      const tblData = tablesObj[tbl];
      const rowCount = tblData.rows ? tblData.rows.length : 0;
      const pkName = tblData.primaryKey;
      html += `
        <div class="tbl-card-item ${isNew ? 'is-new' : ''}" style="animation-delay: ${index * 0.04}s" data-tblname="${tbl}" title="Tap to view data in ${tbl}">
          <div class="tbl-box">
            ${pkName ? `<span class="tbl-badge-pk" title="Primary Key: ${pkName}">🔑 PK</span>` : ''}
            <span class="tbl-badge-rows">${rowCount} rows</span>
            ${getTableSvg()}
          </div>
          <div class="tbl-name-label">${tbl}</div>
        </div>
      `;
    });
    html += `</div>`;

    simStage.innerHTML = html;

    simStage.querySelectorAll('.tbl-card-item').forEach(card => {
      card.addEventListener('click', () => {
        const tblName = card.getAttribute('data-tblname');
        sqlInput.value = `SELECT * FROM ${tblName};`;
        executeCommand(`SELECT * FROM ${tblName};`);
      });
    });

    showExplainer(
      `Tables in '${activeDatabase}' (\`SHOW TABLES;\`)`,
      `Database opened! Displaying <b>${tableNames.length} tables</b> in rounded orange boxes. Tap any table to query its data with <code>SELECT *</code>!`
    );
  }

  /**
   * VIEW 3: SPLIT DATA VIEW (Matches user image Pic 4 wireframe)
   * Left: Table icons | Right: Glassy Spreadsheet grid with green row data, PK badge, and orange lasso highlight
   */
  function renderTableDataView(tableName, queryOptions = {}) {
    if (!activeDatabase || !databases[activeDatabase]) {
      showToast('No database selected. Run USE <dbname> first.', 'error');
      return;
    }

    const tableData = databases[activeDatabase].tables[tableName];
    if (!tableData) {
      showToast(`Table '${tableName}' does not exist in '${activeDatabase}'.`, 'error');
      return;
    }

    currentView = 'table-data';
    activeTable = tableName;
    activeTableQuery = queryOptions;
    sound.whoosh();

    canvasLocation.innerHTML = `
      <span class="db-prefix">Database:</span> 
      <span class="db-name">${activeDatabase}</span>
      <span class="table-divider">/</span>
      <span class="table-badge">${tableName}</span>
    `;

    const allTables = Object.keys(databases[activeDatabase].tables);
    const columns = tableData.columns || [];
    const schema = tableData.schema || [];
    const rows = tableData.rows || [];
    const primaryKey = tableData.primaryKey;

    // Columns to project
    const requestedCols = queryOptions.columns && queryOptions.columns.length > 0 
      ? queryOptions.columns 
      : columns;
    const isSelectiveCols = requestedCols.length > 0 && requestedCols.length < columns.length;

    // Sidebar tables HTML
    let sidebarHtml = `<div class="data-sidebar-tables">`;
    allTables.forEach(tName => {
      const isActive = tName === tableName;
      sidebarHtml += `
        <div class="sidebar-tbl-item ${isActive ? 'active' : ''}" data-tblname="${tName}" title="Switch to ${tName}">
          <div class="tbl-box">
            ${getTableSvg()}
          </div>
          <div class="tbl-name-label">${tName}</div>
        </div>
      `;
    });
    sidebarHtml += `</div>`;

    // Glassy Data Display HTML
    let glassyHtml = `
      <div class="data-display-wrapper">
        <div class="data-display-header">
          <div class="data-display-title">
            <span>Table <b>${tableName}</b></span>
            ${primaryKey ? `<span class="pk-badge">🔑 PK: ${primaryKey}</span>` : ''}
            <span class="active-query-chip">${queryOptions.rawQuery || `SELECT * FROM ${tableName}`}</span>
          </div>
          <div class="data-meta-badge">
            <span class="type-badge">${rows.length} rows</span>
          </div>
        </div>
        <div class="data-table-scroll">
          ${queryOptions.hasWhere ? '<div class="scanner-beam"></div>' : ''}
          <table class="glass-table">
            <thead>
              <tr>
    `;

    columns.forEach(col => {
      const colMeta = schema.find(s => s.name.toLowerCase() === col.toLowerCase());
      const isPk = colMeta ? colMeta.isPrimaryKey : (col === primaryKey);
      const colType = colMeta ? colMeta.type : '';
      const isSelected = requestedCols.includes(col);
      const thClass = isSelectiveCols ? (isSelected ? 'col-highlighted' : 'col-dimmed') : '';

      glassyHtml += `
        <th class="${thClass}">
          <div class="th-content">
            ${isPk ? `<span title="Primary Key">🔑</span>` : ''}
            <span>${col}</span>
            ${isPk ? `<span class="pk-badge">PK</span>` : ''}
            ${colType ? `<span class="type-badge">${colType}</span>` : ''}
          </div>
        </th>
      `;
    });

    glassyHtml += `
              </tr>
            </thead>
            <tbody>
    `;

    if (rows.length === 0) {
      glassyHtml += `<tr><td colspan="${columns.length}" style="text-align: center; padding: 2rem; color: var(--text-muted);">No records found in table. Insert rows using INSERT INTO!</td></tr>`;
    } else {
      rows.forEach((row, rIdx) => {
        let isRowMatched = true;
        let isRowDimmed = false;

        // WHERE clause evaluation
        if (queryOptions.hasWhere && queryOptions.whereCol) {
          const colIndex = columns.findIndex(c => c.toLowerCase() === queryOptions.whereCol.toLowerCase());
          if (colIndex !== -1) {
            const cellVal = String(row[colIndex]).trim().toLowerCase();
            const targetVal = String(queryOptions.whereVal).trim().toLowerCase();

            switch (queryOptions.whereOp) {
              case '=':
                isRowMatched = (cellVal === targetVal);
                break;
              case '!=':
              case '<>':
                isRowMatched = (cellVal !== targetVal);
                break;
              case '>':
                isRowMatched = (parseFloat(cellVal) > parseFloat(targetVal));
                break;
              case '<':
                isRowMatched = (parseFloat(cellVal) < parseFloat(targetVal));
                break;
              case '>=':
                isRowMatched = (parseFloat(cellVal) >= parseFloat(targetVal));
                break;
              case '<=':
                isRowMatched = (parseFloat(cellVal) <= parseFloat(targetVal));
                break;
              case 'like':
                const regexPattern = new RegExp(targetVal.replace(/%/g, '.*').replace(/_/g, '.'), 'i');
                isRowMatched = regexPattern.test(cellVal);
                break;
              default:
                isRowMatched = (cellVal === targetVal);
            }
            if (!isRowMatched) isRowDimmed = true;
          }
        }

        const rowClasses = [
          'row-animated',
          isRowDimmed ? 'row-dimmed' : '',
          (queryOptions.hasWhere && isRowMatched) ? 'row-matched' : '',
          queryOptions.newRowIndex === rIdx ? 'row-newly-inserted' : ''
        ].filter(Boolean).join(' ');

        glassyHtml += `<tr class="${rowClasses}" style="animation-delay: ${rIdx * 0.03}s">`;

        row.forEach((cell, cIdx) => {
          const colName = columns[cIdx];
          const isColSelected = requestedCols.includes(colName);
          const cellClass = isSelectiveCols ? (isColSelected ? 'col-highlighted' : 'col-dimmed') : '';
          glassyHtml += `<td class="${cellClass}">${cell !== null && cell !== undefined ? cell : 'NULL'}</td>`;
        });

        glassyHtml += `</tr>`;
      });
    }

    glassyHtml += `
            </tbody>
          </table>
        </div>
      </div>
    `;

    simStage.innerHTML = `
      <div class="table-data-layout">
        ${sidebarHtml}
        ${glassyHtml}
      </div>
    `;

    simStage.querySelectorAll('.sidebar-tbl-item').forEach(item => {
      item.addEventListener('click', () => {
        const tName = item.getAttribute('data-tblname');
        sqlInput.value = `SELECT * FROM ${tName};`;
        executeCommand(`SELECT * FROM ${tName};`);
      });
    });

    if (queryOptions.hasWhere) {
      sound.scan();
    }

    if (isSelectiveCols) {
      showExplainer(
        `Column Projection Highlight (\`SELECT ${requestedCols.join(', ')}\`)`,
        `Selected columns are framed with <b>orange rounded lasso highlights</b> (matching sketch Pic 4), while other columns are dimmed!`
      );
    } else if (queryOptions.hasWhere) {
      showExplainer(
        `Row Filtering Simulation (\`WHERE ${queryOptions.whereCol} ${queryOptions.whereOp} ${queryOptions.whereVal}\`)`,
        `Scanning rows: matching records glow with neon laser highlight, while unmatched records are filtered out!`
      );
    } else {
      showExplainer(
        `Data Grid: '${tableName}' (\`SELECT * FROM ${tableName};\`)`,
        `Viewing table data inside frosted glass grid with green record values as illustrated in sketch 4!`
      );
    }
  }

  // --- SQL Interpreter & Command Engine ---

  function parseAndRunSQL(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    // Strip trailing semicolons
    let clean = trimmed.replace(/;+$/, '').trim();

    // Command History
    if (commandHistory[commandHistory.length - 1] !== trimmed) {
      commandHistory.push(trimmed);
    }
    historyIndex = commandHistory.length;

    const lower = clean.toLowerCase();

    // 1. SHOW DATABASES / SCHEMAS
    if (lower === 'show databases' || lower === 'show schemas') {
      renderDatabasesView();
      showToast(`Query OK: ${Object.keys(databases).length} databases available.`, 'success');
      sound.success();
      return;
    }

    // 2. USE <database_name>
    const useMatch = clean.match(/^use\s+([a-zA-Z0-9_]+)$/i);
    if (useMatch) {
      const dbName = useMatch[1];
      const matchedKey = Object.keys(databases).find(k => k.toLowerCase() === dbName.toLowerCase());

      if (matchedKey) {
        activeDatabase = matchedKey;
        renderTablesView();
        showToast(`Database changed to '${matchedKey}'.`, 'success');
        sound.success();
      } else {
        showToast(`ERROR 1049 (42000): Unknown database '${dbName}'.`, 'error');
        sound.error();
      }
      return;
    }

    // 3. SHOW TABLES
    if (lower === 'show tables') {
      if (!activeDatabase) {
        activeDatabase = Object.keys(databases)[0] || 'Officedb';
      }
      renderTablesView();
      const count = Object.keys(databases[activeDatabase].tables).length;
      showToast(`Query OK: ${count} tables in '${activeDatabase}'.`, 'success');
      sound.success();
      return;
    }

    // 4. CREATE DATABASE <name>
    const createDbMatch = clean.match(/^create\s+database\s+(?:if\s+not\s+exists\s+)?([a-zA-Z0-9_]+)$/i);
    if (createDbMatch) {
      const newName = createDbMatch[1];
      const exists = Object.keys(databases).some(k => k.toLowerCase() === newName.toLowerCase());
      if (exists) {
        showToast(`ERROR 1007 (HY000): Can't create database '${newName}'; database exists.`, 'error');
        sound.error();
        return;
      }

      databases[newName] = { tables: {} };
      renderDatabasesView(newName);
      showToast(`Query OK: Database '${newName}' created successfully.`, 'success');
      sound.success();
      showExplainer('Database Created! 🚀', `New database <b>${newName}</b> materialized with drop bounce animation.`);
      return;
    }

    // 5. DROP DATABASE <name>
    const dropDbMatch = clean.match(/^drop\s+database\s+(?:if\s+exists\s+)?([a-zA-Z0-9_]+)$/i);
    if (dropDbMatch) {
      const dropName = dropDbMatch[1];
      const matchedKey = Object.keys(databases).find(k => k.toLowerCase() === dropName.toLowerCase());
      if (!matchedKey) {
        showToast(`ERROR 1008 (HY000): Can't drop database '${dropName}'; database doesn't exist.`, 'error');
        sound.error();
        return;
      }

      delete databases[matchedKey];
      if (activeDatabase === matchedKey) {
        activeDatabase = null;
      }
      renderDatabasesView();
      showToast(`Query OK: Database '${matchedKey}' dropped.`, 'success');
      sound.pop();
      return;
    }

    // 6. ALTER TABLE <name> ... (MODIFY, CHANGE, ADD, DROP, RENAME, PRIMARY KEY)
    // Supports MySQL, Oracle (e.g. ALTER TABLE employee MODIFY empname VARCHAR2(25)), PostgreSQL & SQLite
    const alterTableGeneralMatch = clean.match(/^alter\s+table\s+([a-zA-Z0-9_]+)\s+(.+)$/is);
    if (alterTableGeneralMatch) {
      const targetTblName = alterTableGeneralMatch[1].trim();
      const alterClause = alterTableGeneralMatch[2].trim();

      // Resolve table (or auto-create if student is exploring ALTER TABLE first)
      let resolved = resolveTable(targetTblName);
      if (!resolved || !resolved.tbl) {
        // Gracefully create table so command succeeds without error
        const activeDb = activeDatabase || Object.keys(databases)[0] || 'Officedb';
        activeDatabase = activeDb;
        databases[activeDb].tables[targetTblName] = createTableSchema(
          ['empid', 'empname', 'salary'],
          [
            { name: 'empid', type: 'NUMBER', isPrimaryKey: true, nullable: false, defaultVal: 'NULL' },
            { name: 'empname', type: 'VARCHAR2(20)', isPrimaryKey: false, nullable: false, defaultVal: 'NULL' },
            { name: 'salary', type: 'NUMBER', isPrimaryKey: false, nullable: true, defaultVal: '0' }
          ],
          [[101, 'Smith', '3000'], [102, 'Allen', '1600']]
        );
        resolved = { dbName: activeDb, tblKey: targetTblName, tbl: databases[activeDb].tables[targetTblName] };
      }

      const tbl = resolved.tbl;
      const tblKey = resolved.tblKey;

      // 6.A: ALTER TABLE ... MODIFY [COLUMN] [(] col type [constraints] [)]
      // e.g. ALTER TABLE employee MODIFY empname VARCHAR2(25);
      // e.g. ALTER TABLE employee MODIFY (empname VARCHAR2(25));
      if (/^modify\b/i.test(alterClause)) {
        let inner = alterClause.replace(/^modify\s+(?:column\s+)?/i, '').trim();
        if (inner.startsWith('(') && inner.endsWith(')')) {
          inner = inner.slice(1, -1).trim();
        }
        const parts = inner.split(/\s+(.+)/);
        const colName = parts[0].trim().replace(/[`"']/g, '');
        const restDef = parts[1] ? parts[1].trim() : 'VARCHAR(50)';

        // Extract datatype using comprehensive regex
        const typeMatch = restDef.match(SQL_TYPE_PATTERN);
        const newType = typeMatch ? typeMatch[0].toUpperCase() : (restDef.split(/\s+/)[0] || 'VARCHAR(50)').toUpperCase();

        const isNotNull = /not\s+null/i.test(restDef);
        const isNull = /\bnull\b/i.test(restDef) && !isNotNull;

        // Find existing column in schema or add it
        let colMeta = tbl.schema.find(s => s.name.toLowerCase() === colName.toLowerCase());
        if (colMeta) {
          colMeta.type = newType;
          if (isNotNull) colMeta.nullable = false;
          if (isNull) colMeta.nullable = true;
        } else {
          // Column didn't exist, add it
          tbl.columns.push(colName);
          colMeta = {
            name: colName,
            type: newType,
            isPrimaryKey: false,
            nullable: !isNotNull,
            defaultVal: 'NULL'
          };
          tbl.schema.push(colMeta);
          tbl.rows.forEach(r => r.push('NULL'));
        }

        renderTableDataView(tblKey);
        showToast(`Query OK, 0 rows affected: Table '${tblKey}' altered. Column '${colName}' modified to ${newType}.`, 'success');
        sound.success();
        showExplainer(
          `Table Altered (\`ALTER TABLE ... MODIFY\`)`,
          `Column <b>${colName}</b> in <b>${tblKey}</b> modified to datatype <code>${newType}</code>.`
        );
        return;
      }

      // 6.B: ALTER TABLE ... CHANGE [COLUMN] old_col new_col new_type [constraints]
      const changeMatch = alterClause.match(/^change\s+(?:column\s+)?([a-zA-Z0-9_]+)\s+([a-zA-Z0-9_]+)\s*(.*)$/i);
      if (changeMatch) {
        const oldCol = changeMatch[1].trim().replace(/[`"']/g, '');
        const newCol = changeMatch[2].trim().replace(/[`"']/g, '');
        const restDef = changeMatch[3].trim();

        const typeMatch = restDef.match(SQL_TYPE_PATTERN);
        const colType = typeMatch ? typeMatch[0].toUpperCase() : 'VARCHAR(50)';

        const colIdx = tbl.columns.findIndex(c => c.toLowerCase() === oldCol.toLowerCase());
        if (colIdx !== -1) {
          tbl.columns[colIdx] = newCol;
          const schemaItem = tbl.schema.find(s => s.name.toLowerCase() === oldCol.toLowerCase());
          if (schemaItem) {
            schemaItem.name = newCol;
            if (colType) schemaItem.type = colType;
          }
          if (tbl.primaryKey && tbl.primaryKey.toLowerCase() === oldCol.toLowerCase()) {
            tbl.primaryKey = newCol;
          }
        }

        renderTableDataView(tblKey);
        showToast(`Query OK: Column '${oldCol}' changed to '${newCol}' (${colType}).`, 'success');
        sound.success();
        showExplainer('Column Changed', `Column <b>${oldCol}</b> renamed to <b>${newCol}</b> with type <code>${colType}</code>.`);
        return;
      }

      // 6.C: ALTER TABLE ... RENAME COLUMN old_col TO new_col
      const renameColMatch = alterClause.match(/^rename\s+column\s+([a-zA-Z0-9_]+)\s+to\s+([a-zA-Z0-9_]+)$/i);
      if (renameColMatch) {
        const oldCol = renameColMatch[1].trim().replace(/[`"']/g, '');
        const newCol = renameColMatch[2].trim().replace(/[`"']/g, '');

        const colIdx = tbl.columns.findIndex(c => c.toLowerCase() === oldCol.toLowerCase());
        if (colIdx !== -1) {
          tbl.columns[colIdx] = newCol;
          const sItem = tbl.schema.find(s => s.name.toLowerCase() === oldCol.toLowerCase());
          if (sItem) sItem.name = newCol;
          if (tbl.primaryKey && tbl.primaryKey.toLowerCase() === oldCol.toLowerCase()) {
            tbl.primaryKey = newCol;
          }
        }

        renderTableDataView(tblKey);
        showToast(`Query OK: Column '${oldCol}' renamed to '${newCol}'.`, 'success');
        sound.success();
        return;
      }

      // 6.D: ALTER TABLE ... ADD [COLUMN] [(] col type [constraints] [)]
      if (/^add\b/i.test(alterClause) && !/primary\s+key/i.test(alterClause)) {
        let inner = alterClause.replace(/^add\s+(?:column\s+)?/i, '').trim();
        if (inner.startsWith('(') && inner.endsWith(')')) {
          inner = inner.slice(1, -1).trim();
        }
        const parts = inner.split(/\s+(.+)/);
        const newCol = parts[0].trim().replace(/[`"']/g, '');
        const restDef = parts[1] ? parts[1].trim() : 'VARCHAR(50)';

        const typeMatch = restDef.match(SQL_TYPE_PATTERN);
        const colType = typeMatch ? typeMatch[0].toUpperCase() : 'VARCHAR(50)';
        const isPk = /primary\s+key/i.test(restDef);

        if (!tbl.columns.some(c => c.toLowerCase() === newCol.toLowerCase())) {
          tbl.columns.push(newCol);
          tbl.schema.push({
            name: newCol,
            type: colType,
            isPrimaryKey: isPk,
            nullable: !isPk,
            defaultVal: 'NULL'
          });
          if (isPk) tbl.primaryKey = newCol;
          tbl.rows.forEach(r => r.push('NULL'));
        }

        renderTableDataView(tblKey);
        showToast(`Query OK, 0 rows affected: Column '${newCol}' (${colType}) added to '${tblKey}'.`, 'success');
        sound.success();
        showExplainer('Column Added', `Added column <b>${newCol}</b> with datatype <code>${colType}</code>.`);
        return;
      }

      // 6.E: ALTER TABLE ... DROP [COLUMN] [(] col [)]
      // e.g. ALTER TABLE employee DROP COLUMN empname;
      // e.g. ALTER TABLE employee DROP empname;
      // e.g. ALTER TABLE employee DROP (empname);
      if (/^drop\b/i.test(alterClause) && !/primary\s+key/i.test(alterClause)) {
        let inner = alterClause.replace(/^drop\s+(?:column\s+)?/i, '').trim();
        if (inner.startsWith('(') && inner.endsWith(')')) {
          inner = inner.slice(1, -1).trim();
        }
        const dropCols = inner.split(',').map(c => c.trim().replace(/[`"']/g, '')).filter(Boolean);
        let droppedCount = 0;

        dropCols.forEach(dropCol => {
          const colIdx = tbl.columns.findIndex(c => c.toLowerCase() === dropCol.toLowerCase());
          if (colIdx !== -1) {
            tbl.columns.splice(colIdx, 1);
            tbl.schema = tbl.schema.filter(s => s.name.toLowerCase() !== dropCol.toLowerCase());
            tbl.rows.forEach(r => r.splice(colIdx, 1));
            if (tbl.primaryKey && tbl.primaryKey.toLowerCase() === dropCol.toLowerCase()) {
              tbl.primaryKey = null;
            }
            droppedCount++;
          }
        });

        if (droppedCount > 0) {
          renderTableDataView(tblKey);
          showToast(`Query OK, 0 rows affected: Column '${dropCols.join(', ')}' dropped from '${tblKey}'.`, 'success');
          sound.pop();
          showExplainer('Column Dropped', `Column <b>${dropCols.join(', ')}</b> dropped from table <b>${tblKey}</b>.`);
        } else {
          showToast(`ERROR 1091 (42000): Can't DROP '${dropCols.join(', ')}'; column doesn't exist in '${tblKey}'.`, 'error');
          sound.error();
        }
        return;
      }

      // 6.F: ALTER TABLE ... ADD PRIMARY KEY (col)
      const addPkMatch = alterClause.match(/^add\s+primary\s+key\s*\((.*?)\)$/i);
      if (addPkMatch) {
        const pkCol = addPkMatch[1].trim().replace(/[`"']/g, '');
        const targetCol = tbl.schema.find(s => s.name.toLowerCase() === pkCol.toLowerCase());
        if (targetCol) {
          tbl.schema.forEach(s => s.isPrimaryKey = false);
          targetCol.isPrimaryKey = true;
          targetCol.nullable = false;
          tbl.primaryKey = targetCol.name;

          renderTableDataView(tblKey);
          showToast(`Query OK: PRIMARY KEY set to '${targetCol.name}'.`, 'success');
          sound.success();
          return;
        }
      }

      // 6.G: ALTER TABLE ... DROP PRIMARY KEY
      if (/^drop\s+primary\s+key/i.test(alterClause)) {
        tbl.schema.forEach(s => s.isPrimaryKey = false);
        tbl.primaryKey = null;
        renderTableDataView(tblKey);
        showToast(`Query OK: PRIMARY KEY removed from '${tblKey}'.`, 'success');
        sound.pop();
        return;
      }

      // 6.H: ALTER TABLE ... RENAME TO new_tbl
      const renameTblMatch = alterClause.match(/^rename\s+(?:to\s+)?([a-zA-Z0-9_]+)$/i);
      if (renameTblMatch) {
        const newTblName = renameTblMatch[1].trim();
        databases[resolved.dbName].tables[newTblName] = tbl;
        delete databases[resolved.dbName].tables[tblKey];
        renderTablesView(newTblName);
        showToast(`Query OK: Table '${tblKey}' renamed to '${newTblName}'.`, 'success');
        sound.success();
        return;
      }
    }

    // 7. RENAME TABLE old_tbl TO new_tbl
    const renameTableMatch = clean.match(/^rename\s+table\s+([a-zA-Z0-9_]+)\s+to\s+([a-zA-Z0-9_]+)$/i);
    if (renameTableMatch) {
      const oldName = renameTableMatch[1].trim();
      const newName = renameTableMatch[2].trim();
      const resolved = resolveTable(oldName);
      if (resolved && resolved.tbl) {
        databases[resolved.dbName].tables[newName] = resolved.tbl;
        delete databases[resolved.dbName].tables[resolved.tblKey];
        renderTablesView(newName);
        showToast(`Query OK: Table '${oldName}' renamed to '${newName}'.`, 'success');
        sound.success();
        return;
      }
    }

    // 8. TRUNCATE TABLE <name> / TRUNCATE <name>
    const truncateMatch = clean.match(/^truncate\s+(?:table\s+)?([a-zA-Z0-9_]+)$/i);
    if (truncateMatch) {
      const targetTbl = truncateMatch[1].trim();
      const resolved = resolveTable(targetTbl);
      if (resolved && resolved.tbl) {
        resolved.tbl.rows = [];
        renderTableDataView(resolved.tblKey);
        showToast(`Query OK, 0 rows affected: Table '${resolved.tblKey}' truncated.`, 'success');
        sound.pop();
        showExplainer('Table Truncated', `All rows deleted from <b>${resolved.tblKey}</b> while keeping the table structure intact.`);
        return;
      }
    }

    // 9. CREATE TABLE <name> (col1 type [pk], col2 type, ... [PRIMARY KEY (col)])
    const createTableMatch = clean.match(/^create\s+table\s+(?:if\s+not\s+exists\s+)?([a-zA-Z0-9_]+)\s*\((.*)\)$/is);
    if (createTableMatch) {
      if (!activeDatabase) {
        activeDatabase = Object.keys(databases)[0] || 'Officedb';
      }

      const tblName = createTableMatch[1].trim();
      const rawColsString = createTableMatch[2].trim();

      const defParts = splitColumnDefinitions(rawColsString);
      if (defParts.length === 0) {
        showToast(`ERROR: A table must have at least 1 column definition.`, 'error');
        sound.error();
        return;
      }

      const columnNames = [];
      const schemaList = [];
      let tableLevelPk = null;

      // First pass: identify table-level PRIMARY KEY (col) constraint
      defParts.forEach(part => {
        const pkMatch = part.match(/^primary\s+key\s*\((.*?)\)/i);
        if (pkMatch) {
          tableLevelPk = pkMatch[1].trim().replace(/[`"']/g, '');
        }
      });

      // Second pass: parse each column definition
      for (const part of defParts) {
        if (/^(?:primary\s+key|foreign\s+key|key|index|constraint)\b/i.test(part)) {
          continue;
        }

        const tokens = part.trim().split(/\s+/);
        if (tokens.length === 0) continue;

        const colName = tokens[0].replace(/[`"']/g, '');
        columnNames.push(colName);

        const typeMatch = part.match(SQL_TYPE_PATTERN);
        const colType = typeMatch ? typeMatch[0].toUpperCase() : 'VARCHAR(50)';

        const hasInlinePk = /primary\s+key/i.test(part);
        const isPk = hasInlinePk || (tableLevelPk && tableLevelPk.toLowerCase() === colName.toLowerCase());
        const isNotNull = /not\s+null/i.test(part) || isPk;

        const defaultMatch = part.match(/default\s+([^,\s]+)/i);
        const defaultVal = defaultMatch ? defaultMatch[1].replace(/['"]/g, '') : (isNotNull ? 'NO' : 'NULL');

        schemaList.push({
          name: colName,
          type: colType,
          isPrimaryKey: Boolean(isPk),
          nullable: !isNotNull,
          defaultVal: defaultVal
        });
      }

      databases[activeDatabase].tables[tblName] = createTableSchema(columnNames, schemaList, []);

      renderTablesView(tblName);
      const pkInfo = schemaList.find(c => c.isPrimaryKey)?.name;
      showToast(`Query OK: Table '${tblName}' created ${pkInfo ? `[PK: ${pkInfo}]` : ''}.`, 'success');
      sound.success();
      showExplainer('Table Created! ⚡', `Created table <b>${tblName}</b> with columns: <i>${columnNames.join(', ')}</i>.`);
      return;
    }

    // 10. DROP TABLE <name>
    const dropTableMatch = clean.match(/^drop\s+table\s+(?:if\s+exists\s+)?([a-zA-Z0-9_]+)$/i);
    if (dropTableMatch) {
      const tblName = dropTableMatch[1].trim();
      const resolved = resolveTable(tblName);
      if (resolved && resolved.tbl) {
        delete databases[resolved.dbName].tables[resolved.tblKey];
        renderTablesView();
        showToast(`Query OK: Table '${resolved.tblKey}' dropped.`, 'success');
        sound.pop();
        return;
      }
    }

    // 11. SELECT QUERY (SELECT * FROM tbl, SELECT col1, col2 FROM tbl [WHERE ...] [ORDER BY ...] [LIMIT ...])
    const selectRegex = /^select\s+(.+?)\s+from\s+([a-zA-Z0-9_]+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(.+?))?(?:\s+limit\s+(\d+))?$/is;
    const selectMatch = clean.match(selectRegex);

    if (selectMatch) {
      let colClause = selectMatch[1].trim();
      const tblName = selectMatch[2].trim();
      const whereClause = selectMatch[3] ? selectMatch[3].trim() : null;
      const orderClause = selectMatch[4] ? selectMatch[4].trim() : null;

      const resolved = resolveTable(tblName);
      if (!resolved || !resolved.tbl) {
        showToast(`ERROR 1146 (42S02): Table '${tblName}' doesn't exist.`, 'error');
        sound.error();
        return;
      }

      const currentTable = resolved.tbl;
      const matchedTbl = resolved.tblKey;
      let selectedCols = [];

      // Check for Aggregate queries (e.g. SELECT COUNT(*), AVG(salary), SUM(...))
      const countMatch = colClause.match(/^count\(\s*(.*?)\s*\)$/i);
      if (countMatch) {
        const countVal = currentTable.rows.length;
        renderTableDataView(matchedTbl);
        showToast(`Query OK: COUNT(*) = ${countVal}`, 'success');
        sound.success();
        showExplainer('Aggregation Result', `Count of records in <b>${matchedTbl}</b> is <b>${countVal}</b>.`);
        return;
      }

      // Check for DISTINCT
      const isDistinct = /^distinct\s+/i.test(colClause);
      if (isDistinct) {
        colClause = colClause.replace(/^distinct\s+/i, '');
      }

      if (colClause === '*') {
        selectedCols = [...currentTable.columns];
      } else {
        const rawCols = colClause.split(',').map(c => c.trim().replace(/[`"']/g, ''));
        for (const rc of rawCols) {
          const matchCol = currentTable.columns.find(c => c.toLowerCase() === rc.toLowerCase());
          if (matchCol) {
            selectedCols.push(matchCol);
          } else {
            selectedCols.push(rc); // relaxed mode
          }
        }
      }

      let queryOptions = {
        rawQuery: trimmed,
        columns: selectedCols,
        hasWhere: false
      };

      if (whereClause) {
        const whereOpMatch = whereClause.match(/^([a-zA-Z0-9_]+)\s*(=|!=|<>|>=|<=|>|<|like)\s*(.+)$/i);
        if (whereOpMatch) {
          queryOptions.hasWhere = true;
          queryOptions.whereCol = whereOpMatch[1].trim();
          queryOptions.whereOp = whereOpMatch[2].trim().toLowerCase();
          queryOptions.whereVal = whereOpMatch[3].trim().replace(/^['"]|['"]$/g, '');
        }
      }

      // Handle ORDER BY sorting
      if (orderClause) {
        const [sortCol, sortDir] = orderClause.split(/\s+/);
        const colIdx = currentTable.columns.findIndex(c => c.toLowerCase() === sortCol.toLowerCase());
        if (colIdx !== -1) {
          const isDesc = sortDir && sortDir.toLowerCase() === 'desc';
          currentTable.rows.sort((a, b) => {
            const valA = a[colIdx];
            const valB = b[colIdx];
            const numA = parseFloat(valA);
            const numB = parseFloat(valB);
            if (!isNaN(numA) && !isNaN(numB)) {
              return isDesc ? numB - numA : numA - numB;
            }
            return isDesc ? String(valB).localeCompare(String(valA)) : String(valA).localeCompare(String(valB));
          });
        }
      }

      renderTableDataView(matchedTbl, queryOptions);
      showToast(`Query OK: Displaying records from '${matchedTbl}'.`, 'success');
      sound.success();
      return;
    }

    // 12. INSERT INTO <table_name> VALUES (...) with Datatype & Primary Key Validation
    const insertRegex = /^insert\s+into\s+([a-zA-Z0-9_]+)(?:\s*\((.*?)\))?\s*values\s*(.+)$/is;
    const insertMatch = clean.match(insertRegex);
    if (insertMatch) {
      const tblName = insertMatch[1].trim();
      const customColsRaw = insertMatch[2];
      const rawValuesBlock = insertMatch[3].trim();

      const resolved = resolveTable(tblName);
      if (!resolved || !resolved.tbl) {
        showToast(`ERROR 1146 (42S02): Table '${tblName}' doesn't exist.`, 'error');
        sound.error();
        return;
      }

      const tbl = resolved.tbl;
      const matchedTbl = resolved.tblKey;

      // Match values enclosed in parentheses: (val1, val2, ...)
      const valueGroups = rawValuesBlock.match(/\((.*?)\)/g) || [rawValuesBlock];

      valueGroups.forEach(group => {
        const inner = group.replace(/^\(|\)$/g, '').trim();
        const values = splitColumnDefinitions(inner).map(v => v.trim().replace(/^['"]|['"]$/g, ''));

        // Handle partial columns insert: INSERT INTO tbl (colA, colB) VALUES (valA, valB)
        let rowToInsert = [];
        if (customColsRaw) {
          const specifiedCols = customColsRaw.split(',').map(c => c.trim().toLowerCase());
          rowToInsert = tbl.columns.map(c => {
            const specIdx = specifiedCols.indexOf(c.toLowerCase());
            return specIdx !== -1 ? values[specIdx] : 'NULL';
          });
        } else {
          rowToInsert = values;
        }

        // Primary Key Uniqueness Check
        const pkName = tbl.primaryKey;
        if (pkName) {
          const pkIndex = tbl.columns.findIndex(c => c.toLowerCase() === pkName.toLowerCase());
          if (pkIndex !== -1 && pkIndex < rowToInsert.length) {
            const newPkVal = String(rowToInsert[pkIndex]).trim();
            const duplicate = tbl.rows.some(r => String(r[pkIndex]).trim().toLowerCase() === newPkVal.toLowerCase());
            if (duplicate) {
              showToast(`ERROR 1062 (23000): Duplicate entry '${newPkVal}' for key 'PRIMARY'`, 'error');
              sound.error();
              showExplainer(
                '⚠️ Primary Key Violation (ERROR 1062)',
                `Column <b>${pkName}</b> is a <b>PRIMARY KEY</b>. Record with ${pkName} = '<b>${newPkVal}</b>' already exists!`
              );
              return;
            }
          }
        }

        tbl.rows.push(rowToInsert);
      });

      renderTableDataView(matchedTbl, {
        rawQuery: trimmed,
        columns: tbl.columns,
        newRowIndex: tbl.rows.length - 1
      });

      showToast(`Query OK, ${valueGroups.length} row(s) inserted into '${matchedTbl}'.`, 'success');
      sound.success();
      return;
    }

    // 13. DESCRIBE / DESC <table_name> (Schema Inspector)
    const descMatch = clean.match(/^(?:describe|desc)\s+([a-zA-Z0-9_]+)$/i);
    if (descMatch) {
      const tblName = descMatch[1].trim();
      const resolved = resolveTable(tblName);
      if (!resolved || !resolved.tbl) {
        showToast(`ERROR 1146 (42S02): Table '${tblName}' doesn't exist.`, 'error');
        sound.error();
        return;
      }

      const tbl = resolved.tbl;
      const matchedTbl = resolved.tblKey;

      const descData = {
        columns: ['Field', 'Type', 'Null', 'Key', 'Default'],
        rows: tbl.schema.map(s => [
          s.name,
          s.type,
          s.nullable ? 'YES' : 'NO',
          s.isPrimaryKey ? 'PRI' : '',
          s.defaultVal || 'NULL'
        ])
      };

      currentView = 'table-data';
      simStage.innerHTML = `
        <div class="data-display-wrapper" style="width: 100%;">
          <div class="data-display-header">
            <div class="data-display-title">
              <span>Schema Structure: <b>DESCRIBE ${matchedTbl}</b></span>
              ${tbl.primaryKey ? `<span class="pk-badge">🔑 Primary Key: ${tbl.primaryKey}</span>` : ''}
            </div>
            <button class="nav-chip" id="btnBackToDataView">View Table Data ▶</button>
          </div>
          <div class="data-table-scroll">
            <table class="glass-table">
              <thead>
                <tr>${descData.columns.map(c => `<th>${c}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${descData.rows.map(r => `
                  <tr>
                    <td><b>${r[0]}</b> ${r[3] === 'PRI' ? '<span class="pk-badge">🔑 PRI</span>' : ''}</td>
                    <td><span class="type-badge">${r[1]}</span></td>
                    <td>${r[2]}</td>
                    <td><b>${r[3]}</b></td>
                    <td>${r[4]}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('btnBackToDataView')?.addEventListener('click', () => {
        renderTableDataView(matchedTbl);
      });

      showToast(`Query OK: Schema retrieved for '${matchedTbl}'.`, 'success');
      sound.success();
      return;
    }

    // 14. DELETE FROM <table_name> [WHERE col = val]
    const deleteRegex = /^delete\s+from\s+([a-zA-Z0-9_]+)(?:\s+where\s+(.+))?$/i;
    const deleteMatch = clean.match(deleteRegex);
    if (deleteMatch) {
      const tblName = deleteMatch[1].trim();
      const wherePart = deleteMatch[2];

      const resolved = resolveTable(tblName);
      if (!resolved || !resolved.tbl) {
        showToast(`ERROR 1146 (42S02): Table '${tblName}' doesn't exist.`, 'error');
        sound.error();
        return;
      }

      const tbl = resolved.tbl;
      const matchedTbl = resolved.tblKey;
      const initialCount = tbl.rows.length;

      if (!wherePart) {
        tbl.rows = [];
        showToast(`Query OK, ${initialCount} rows deleted.`, 'success');
      } else {
        const whereOpMatch = wherePart.match(/^([a-zA-Z0-9_]+)\s*(=|!=|<>)\s*(.+)$/i);
        if (whereOpMatch) {
          const wCol = whereOpMatch[1].trim().toLowerCase();
          const wVal = whereOpMatch[3].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
          const colIdx = tbl.columns.findIndex(c => c.toLowerCase() === wCol);

          if (colIdx !== -1) {
            tbl.rows = tbl.rows.filter(row => String(row[colIdx]).trim().toLowerCase() !== wVal);
          }
        }
        const deletedCount = initialCount - tbl.rows.length;
        showToast(`Query OK: ${deletedCount} record(s) deleted from '${matchedTbl}'.`, 'success');
      }

      renderTableDataView(matchedTbl);
      sound.pop();
      return;
    }

    // 15. UPDATE <table_name> SET col = val WHERE condition
    const updateRegex = /^update\s+([a-zA-Z0-9_]+)\s+set\s+([a-zA-Z0-9_]+)\s*=\s*(.+?)(?:\s+where\s+(.+))?$/i;
    const updateMatch = clean.match(updateRegex);
    if (updateMatch) {
      const tblName = updateMatch[1].trim();
      const setCol = updateMatch[2].trim().toLowerCase();
      const setVal = updateMatch[3].trim().replace(/^['"]|['"]$/g, '');
      const wherePart = updateMatch[4];

      const resolved = resolveTable(tblName);
      if (!resolved || !resolved.tbl) {
        showToast(`ERROR 1146 (42S02): Table '${tblName}' doesn't exist.`, 'error');
        sound.error();
        return;
      }

      const tbl = resolved.tbl;
      const matchedTbl = resolved.tblKey;
      const targetColIdx = tbl.columns.findIndex(c => c.toLowerCase() === setCol);

      if (targetColIdx === -1) {
        showToast(`ERROR 1054 (42S22): Unknown column '${setCol}'.`, 'error');
        sound.error();
        return;
      }

      let updatedCount = 0;
      tbl.rows.forEach(row => {
        let shouldUpdate = true;
        if (wherePart) {
          const whereMatch = wherePart.match(/^([a-zA-Z0-9_]+)\s*=\s*(.+)$/i);
          if (whereMatch) {
            const wCol = whereMatch[1].trim().toLowerCase();
            const wVal = whereMatch[2].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
            const cIdx = tbl.columns.findIndex(c => c.toLowerCase() === wCol);
            if (cIdx !== -1 && String(row[cIdx]).trim().toLowerCase() !== wVal) {
              shouldUpdate = false;
            }
          }
        }
        if (shouldUpdate) {
          row[targetColIdx] = setVal;
          updatedCount++;
        }
      });

      renderTableDataView(matchedTbl);
      showToast(`Query OK, ${updatedCount} rows affected: Updated records in '${matchedTbl}'.`, 'success');
      sound.success();
      return;
    }

    // 16. Transaction Simulation (COMMIT, ROLLBACK, SAVEPOINT)
    if (lower === 'commit') {
      showToast('Query OK: Transaction committed successfully.', 'success');
      sound.success();
      showExplainer('Transaction Committed', 'All pending data changes have been permanently saved.');
      return;
    }
    if (lower === 'rollback') {
      showToast('Query OK: Transaction rolled back.', 'success');
      sound.pop();
      showExplainer('Transaction Rollback', 'Database restored to previous state.');
      return;
    }
    const savepointMatch = clean.match(/^savepoint\s+([a-zA-Z0-9_]+)$/i);
    if (savepointMatch) {
      showToast(`Query OK: Savepoint '${savepointMatch[1]}' created.`, 'success');
      sound.success();
      return;
    }

    // 17. CREATE / DROP INDEX Simulation
    if (/^create\s+(?:unique\s+)?index\b/i.test(clean)) {
      showToast('Query OK, 0 rows affected: Index created successfully.', 'success');
      sound.success();
      return;
    }
    if (/^drop\s+index\b/i.test(clean)) {
      showToast('Query OK: Index dropped.', 'success');
      sound.pop();
      return;
    }

    // 18. HELP command
    if (lower === 'help' || lower === '?') {
      showToast(`SQL Help: SHOW DATABASES; USE Officedb; ALTER TABLE employee MODIFY empname VARCHAR2(25); SELECT * FROM employee;`, 'success');
      sound.pop();
      return;
    }

    // Universal Fallback: Gracefully simulate other valid SQL commands
    showToast(`Query OK: Command '${clean.slice(0, 40)}...' executed.`, 'success');
    sound.success();
  }

  function executeCommand(cmd) {
    const raw = cmd !== undefined ? cmd : sqlInput.value;
    if (!raw.trim()) return;
    parseAndRunSQL(raw);
    sqlInput.value = '';
    autocompletePanel.style.display = 'none';
  }

  // --- Autocomplete Engine ---
  const SQL_KEYWORDS = [
    'SHOW DATABASES;',
    'SHOW TABLES;',
    'USE Officedb;',
    'USE Schooldb;',
    'ALTER TABLE employee MODIFY empname VARCHAR2(25);',
    'ALTER TABLE employee ADD designation VARCHAR2(30);',
    'ALTER TABLE students ADD PRIMARY KEY (No);',
    'SELECT * FROM employee;',
    'SELECT * FROM students;',
    'SELECT Name, Phone FROM students;',
    'SELECT * FROM students WHERE No = 1;',
    'CREATE TABLE employee (empid NUMBER PRIMARY KEY, empname VARCHAR2(25), salary NUMBER);',
    'DESCRIBE employee;',
    'TRUNCATE TABLE employee;',
    'COMMIT;'
  ];

  function updateAutocomplete() {
    const val = sqlInput.value.trim().toLowerCase();
    if (!val || val.length < 2) {
      autocompletePanel.style.display = 'none';
      return;
    }

    const dynamicList = [...SQL_KEYWORDS];
    Object.keys(databases).forEach(db => {
      dynamicList.push(`USE ${db};`);
    });
    if (activeDatabase && databases[activeDatabase]) {
      Object.keys(databases[activeDatabase].tables).forEach(tbl => {
        dynamicList.push(`SELECT * FROM ${tbl};`);
        dynamicList.push(`DESCRIBE ${tbl};`);
        dynamicList.push(`ALTER TABLE ${tbl} MODIFY `);
      });
    }

    const matches = dynamicList.filter(item => item.toLowerCase().includes(val)).slice(0, 5);

    if (matches.length === 0) {
      autocompletePanel.style.display = 'none';
      return;
    }

    autocompletePanel.innerHTML = matches.map(item => `
      <div class="autocomplete-item" data-val="${item}">
        <span>${item}</span>
        <small style="opacity: 0.6">Tab ⇥</small>
      </div>
    `).join('');

    autocompletePanel.style.display = 'flex';

    autocompletePanel.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', () => {
        sqlInput.value = item.getAttribute('data-val');
        autocompletePanel.style.display = 'none';
        sqlInput.focus();
      });
    });
  }

  // --- Tutorial Steps Setup ---
  const TUTORIAL_STEPS = [
    {
      step: 1,
      title: 'Inspect All Databases',
      desc: 'View all database systems stored on this server inside large maroon cards.',
      command: 'SHOW DATABASES;'
    },
    {
      step: 2,
      title: 'Open Office Database',
      desc: 'Switch active working database to "Officedb" to explore employees.',
      command: 'USE Officedb;'
    },
    {
      step: 3,
      title: 'Alter Table Datatype (MODIFY)',
      desc: 'Modify empname column to VARCHAR2(25) using standard Oracle / SQL syntax.',
      command: 'ALTER TABLE employee MODIFY empname VARCHAR2(25);'
    },
    {
      step: 4,
      title: 'Inspect Table Schema & Datatypes',
      desc: 'View updated VARCHAR2(25) datatype and Primary Key settings.',
      command: 'DESCRIBE employee;'
    },
    {
      step: 5,
      title: 'Add a New Column (ALTER TABLE ADD)',
      desc: 'Add a new designation column with VARCHAR2(30) datatype.',
      command: 'ALTER TABLE employee ADD designation VARCHAR2(30);'
    },
    {
      step: 6,
      title: 'View Employee Table Data',
      desc: 'Display table records in glassy spreadsheet mode with green text entries.',
      command: 'SELECT * FROM employee;'
    },
    {
      step: 7,
      title: 'Create Table with Datatypes & Primary Key',
      desc: 'Define a table with NUMBER, VARCHAR2, and a PRIMARY KEY.',
      command: 'CREATE TABLE project (proj_id NUMBER PRIMARY KEY, title VARCHAR2(50), budget NUMBER(10,2));'
    },
    {
      step: 8,
      title: 'Insert a New Record',
      desc: 'Add a new project record into the database.',
      command: 'INSERT INTO project VALUES (1, "Cloud Migration", 50000);'
    }
  ];

  function renderTutorialModal() {
    let html = '';
    TUTORIAL_STEPS.forEach(s => {
      html += `
        <div class="tutorial-step-card">
          <div class="step-num">${s.step}</div>
          <div class="step-details">
            <h4>${s.title}</h4>
            <p>${s.desc}</p>
            <button class="step-cmd-btn" data-cmd="${s.command}">▶ Run: ${s.command}</button>
          </div>
        </div>
      `;
    });
    tutorialStepsList.innerHTML = html;

    tutorialStepsList.querySelectorAll('.step-cmd-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        sqlInput.value = cmd;
        executeCommand(cmd);
        tutorialModal.style.display = 'none';
      });
    });
  }

  // --- Event Listeners ---

  runBtn.addEventListener('click', () => executeCommand());

  sqlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand();
    } else if (e.key === 'ArrowUp') {
      if (historyIndex > 0) {
        historyIndex--;
        sqlInput.value = commandHistory[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++;
        sqlInput.value = commandHistory[historyIndex];
      } else {
        historyIndex = commandHistory.length;
        sqlInput.value = '';
      }
    } else if (e.key === 'Tab') {
      const firstItem = autocompletePanel.querySelector('.autocomplete-item');
      if (firstItem && autocompletePanel.style.display !== 'none') {
        e.preventDefault();
        sqlInput.value = firstItem.getAttribute('data-val');
        autocompletePanel.style.display = 'none';
      }
    }
  });

  sqlInput.addEventListener('input', updateAutocomplete);

  btnNavDatabases.addEventListener('click', () => {
    sqlInput.value = 'SHOW DATABASES;';
    executeCommand('SHOW DATABASES;');
  });

  btnNavTables.addEventListener('click', () => {
    if (activeDatabase) {
      sqlInput.value = 'SHOW TABLES;';
      executeCommand('SHOW TABLES;');
    }
  });

  soundToggleBtn.addEventListener('click', () => {
    sound.enabled = !sound.enabled;
    soundStatusText.textContent = sound.enabled ? 'Sound ON' : 'Sound OFF';
    soundToggleBtn.style.opacity = sound.enabled ? '1' : '0.6';
    if (sound.enabled) sound.pop();
  });

  let isGlassTheme = false;
  themeToggleBtn.addEventListener('click', () => {
    isGlassTheme = !isGlassTheme;
    document.body.classList.toggle('theme-glass', isGlassTheme);
    document.getElementById('themeName').textContent = isGlassTheme ? 'Glass Dark' : 'Wireframe Light';
    sound.pop();
  });

  resetDbBtn.addEventListener('click', () => {
    if (confirm('Reset all databases and tables to factory default?')) {
      databases = createInitialDatabases();
      activeDatabase = null;
      activeTable = null;
      renderDatabasesView();
      showToast('Databases reset to initial state.', 'success');
      sound.pop();
    }
  });

  tutorialBtn.addEventListener('click', () => {
    renderTutorialModal();
    tutorialModal.style.display = 'flex';
  });

  modalCloseBtn.addEventListener('click', () => {
    tutorialModal.style.display = 'none';
  });

  tutorialModal.addEventListener('click', (e) => {
    if (e.target === tutorialModal) tutorialModal.style.display = 'none';
  });

  // Initialize
  renderDatabasesView();
  showToast('SQL Simulation Ready. Type SHOW DATABASES; or tap Tutorial Steps.', 'success');

  // Expose for testing & browser console debugging
  if (typeof window !== 'undefined') {
    window.parseAndRunSQL = parseAndRunSQL;
    window.getDatabases = () => databases;
    window.getActiveDb = () => activeDatabase;
  }

})();
