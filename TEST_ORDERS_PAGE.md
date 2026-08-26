# Test Plan: Gestion des Commandes (Orders Management)

## Overview
The Orders Management page has been completely redesigned to match the provided mockup with:
- Table-based layout with sortable columns
- Bulk selection with checkboxes
- Status filter tabs with order counts
- Order details modal
- WhatsApp integration
- Search and filter capabilities

## Test Environment
- **Frontend:** http://localhost:5174
- **Backend:** http://localhost:3000
- **Login:** +212600000001 / Admin@123

---

## Features Implemented

### 1. Page Layout
✅ Header with title and description
✅ Export button (📥)
✅ New Order button (➕)
✅ Status filter tabs (Toutes, En attente, Confirmées, En préparation, Prêtes, Livrées, Annulées)
✅ Tab counts show number of orders in each status
✅ Search bar for finding orders
✅ Filter buttons (Aujourd'hui, Settings)

### 2. Table Layout
✅ Column headers: # COMMANDE, CLIENT, MONTANT, PLATS, STATUT, DATE, ACTIONS
✅ Checkbox column for bulk selection
✅ Select all checkbox in header
✅ Each row displays:
   - Order ID (last 4 digits)
   - Client name + phone number
   - Amount in DH
   - Number of items (🍽️ icon)
   - Status dropdown (not buttons)
   - Date and time
   - Action icons (👁️ for details, 💬 for WhatsApp)

### 3. Bulk Operations
✅ Show selected count when items checked
✅ Status dropdown to change bulk status
✅ "Marquer comme [status]" button
✅ Cancel button to deselect
✅ Bulk updates apply to all selected orders

### 4. Status Management
✅ Dropdown in each row to change status immediately
✅ Available statuses: En attente, Confirmée, En préparation, Prête, Livrée, Annulée
✅ Status dropdown in modal header
✅ Bulk status updates

### 5. Order Details Modal
✅ Modal opens when clicking 👁️ button
✅ Shows order ID and status selector
✅ Displays client info (name, phone)
✅ Shows delivery address
✅ Lists all items with quantities and options
✅ Shows pricing breakdown:
   - Individual item prices
   - Subtotal
   - Delivery fees (Gratuit)
   - Total
✅ Shows internal notes if present
✅ Close button (✕)
✅ WhatsApp button for contacting client
✅ Close and WhatsApp action buttons at bottom

### 6. Responsive Design
✅ Mobile-friendly layout
✅ Table scrolls horizontally on small screens
✅ Modal is responsive
✅ Touch-friendly buttons and checkboxes

---

## Test Cases

### Test 1: Page Load and Initial Display
**Steps:**
1. Login as admin (+212600000001 / Admin@123)
2. Navigate to /admin/commandes
3. Verify page loads without errors

**Expected Results:**
- Page displays with header "Gestion des Commandes"
- Status filter tabs visible with order counts
- Orders table displays all orders
- No console errors

---

### Test 2: Status Filter Tabs
**Steps:**
1. Click on "En attente (7)" tab
2. Verify only pending orders display
3. Click on "Confirmées (12)" tab
4. Verify only confirmed orders display
5. Click on "Toutes (42)" to reset

**Expected Results:**
- Table updates to show filtered orders
- Tab highlights when selected
- Order count matches displayed records
- Tabs are clickable and responsive

---

### Test 3: Bulk Selection
**Steps:**
1. Check the checkbox in the first row
2. Verify "1 commandes sélectionnées" banner appears
3. Check additional rows (total of 3)
4. Verify count updates to "3 commandes sélectionnées"
5. Click the header checkbox to select all visible
6. Verify all rows are checked

**Expected Results:**
- Selection checkboxes work correctly
- Count updates in real-time
- Banner appears/disappears appropriately
- Select-all checkbox selects all visible rows

---

### Test 4: Bulk Status Update
**Steps:**
1. Select 2-3 orders using checkboxes
2. The bulk action banner appears
3. Click the status dropdown and select "Prête"
4. Click "Marquer comme Prête" button
5. Verify orders are updated and table refreshes
6. Click "Annuler" to clear selection

**Expected Results:**
- Status dropdown appears in bulk banner
- Button text updates based on selected status
- Orders are updated on backend
- Table refreshes to show new statuses
- Selection clears after successful update

---

### Test 5: Individual Status Change
**Steps:**
1. Click the status dropdown in any order row
2. Select a different status (e.g., "En préparation")
3. Verify order status updates immediately
4. Reload page to confirm persistence

**Expected Results:**
- Status changes immediately in the table
- Backend receives the update
- Status persists after page reload
- No errors in console

---

### Test 6: Order Details Modal
**Steps:**
1. Click the 👁️ button on any order row
2. Modal opens showing order details
3. Verify order ID and status displayed
4. Check client information (name, phone)
5. Verify delivery address shown
6. Check all items listed with quantities
7. Verify pricing breakdown (subtotal, fees, total)
8. Click ✕ button to close modal

**Expected Results:**
- Modal opens without errors
- All order information displays correctly
- Formatting is clean and readable
- Modal closes on ✕ click
- No console errors

---

### Test 7: Status Change in Modal
**Steps:**
1. Open order details modal
2. Click status dropdown in modal header
3. Select a new status
4. Verify modal status updates
5. Close modal and check table was updated

**Expected Results:**
- Status dropdown works in modal
- Status updates immediately
- Table reflects the change
- Both modal and table stay in sync

---

### Test 8: WhatsApp Integration
**Steps:**
1. Open order details modal
2. Click "💬 Envoyer WhatsApp" button
3. Verify WhatsApp link opens in new tab
4. Check message contains order details

**Expected Results:**
- WhatsApp button opens correctly
- Link opens in new browser tab
- WhatsApp Web loads (or desktop app prompts)
- Client chat opens
- No errors in console

**Alternative:**
- Also test 💬 icon in table Actions column

---

### Test 9: Search (When Implemented)
**Steps:**
1. Enter order ID or customer name in search
2. Verify results filter in real-time
3. Clear search to show all orders

**Expected Results:**
- Search filters orders correctly
- Results update as you type
- Clearing search restores full list

---

### Test 10: Pagination (When Implemented)
**Steps:**
1. Check pagination info at bottom
2. Click "Suivant →" button
3. Verify next page of orders loads
4. Click "← Précédent" to go back

**Expected Results:**
- Pagination info shows current range
- Navigation buttons work
- Orders change correctly

---

### Test 11: Export Button
**Steps:**
1. Click "📥 Exporter" button
2. Verify file download starts (if implemented)

**Expected Results:**
- Button is clickable
- File downloads or placeholder appears
- No errors in console

---

### Test 12: Responsive Design
**Steps:**
1. Open browser DevTools
2. Set viewport to mobile (375px width)
3. Verify page layout adjusts
4. Test table scrolling
5. Check modal on mobile
6. Test button interactions on touch

**Expected Results:**
- Layout adapts to screen size
- Table scrolls horizontally if needed
- Buttons are touch-friendly
- Modal is readable on mobile
- No horizontal scroll on body

---

## Bug Report Template

If issues are found:

```
**Bug:** [Short description]
**Steps to Reproduce:**
1. 
2. 

**Expected Result:**

**Actual Result:**

**Screenshots/Console Errors:**

**Severity:** Critical / High / Medium / Low
```

---

## Sign-Off

- [ ] All tests passed
- [ ] No console errors
- [ ] No performance issues
- [ ] Ready for production

---

## Notes
- Test with sample data from the database
- Verify filtering works with all status combinations
- Test edge cases (empty lists, single item, many items)
- Check keyboard navigation (Tab, Enter, Escape keys)
