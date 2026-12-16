// Illustrative values based on the supplied June 2026 proposal: 6 kW, ₹410,000,
// 8,760 kWh/year, 168 tonnes CO₂ and 270 equivalent trees over the sample
// system lifetime. Replace with current approved assumptions before public use.
const PROPOSAL_SETTINGS = Object.freeze({ sampleKw: 6, sampleCost: 410000, annualKwhPerKw: 1460, lifetimeYears: 25, lifetimeCo2TonnesPerKw: 28, equivalentTreesPerKw: 45 });
const form = document.querySelector('#proposal-form');
const PAYMENT_BANKS = Object.freeze({
  hdfc: { bank: 'HDFC Bank', holder: 'BHUMI SALES AND SERVICES', account: '50200121942402', ifsc: 'HDFC0007425', branch: 'NANDANVAN', type: 'Current Account' },
  sbi: { bank: 'State Bank of India', holder: 'BHUMI SALES AND SERVICES', account: '45355064772', ifsc: 'SBIN0005461', branch: 'CHHAPRUNAGAR (NAGPUR)', type: 'Current Account' }
});
function renderBankDetails() {
  const bank = PAYMENT_BANKS[form.elements.paymentBank.value];
  const details = document.querySelector('#bank-details');
  details.replaceChildren();
  [['Bank', bank.bank], ['Account holder', bank.holder], ['Account number', bank.account], ['IFSC', bank.ifsc], ['Branch', bank.branch], ['Account type', bank.type]].forEach(([label, value]) => {
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.textContent = value;
    details.append(dt, dd);
  });
}
form.elements.paymentBank.addEventListener('change', renderBankDetails);
renderBankDetails();
const panels = [...document.querySelectorAll('[data-panel]')];
const stepButtons = [...document.querySelectorAll('[data-step]')];
const basicCost = form.elements.basicCost;
const subsidyAmount = form.elements.subsidyAmount;
const customTypes = new Set(['Solar street lights', 'Service & maintenance']);
let currentStep = 0;
let furthestStep = 0;
let costEdited = false;
const inr = value => `₹${Math.round(value).toLocaleString('en-IN')}`;
const number = name => Number(form.elements[name].value) || 0;
const text = name => form.elements[name].value.trim();
document.querySelector('#year').textContent = new Date().getFullYear();

const queryType = new URLSearchParams(location.search).get('type');
if (queryType === 'commercial') form.elements.projectClass.value = 'Commercial';
if (queryType === 'hybrid') form.elements.projectType.value = 'Hybrid';
if (queryType === 'streetlights') { form.elements.projectType.value = 'Solar street lights'; form.elements.projectClass.value = 'Community / public'; }
if (queryType === 'maintenance') form.elements.projectType.value = 'Service & maintenance';

function updateSampleCost() {
  const custom = customTypes.has(form.elements.projectType.value);
  basicCost.required = !custom;
  if (!costEdited) basicCost.value = custom ? '' : Math.round(number('sizeKw') * PROPOSAL_SETTINGS.sampleCost / PROPOSAL_SETTINGS.sampleKw);
  basicCost.placeholder = custom ? 'Enter confirmed cost, if known' : 'Indicative basic cost';
}
form.elements.sizeKw.addEventListener('input', updateSampleCost);
form.elements.projectType.addEventListener('change', updateSampleCost);
basicCost.addEventListener('input', () => { costEdited = true; });
updateSampleCost();
function updateSubsidy() {
  const none = form.elements.subsidyType.value === 'none';
  subsidyAmount.disabled = none;
  subsidyAmount.required = !none;
  if (none) subsidyAmount.value = '0';
  else if (subsidyAmount.value === '0') subsidyAmount.value = '';
  subsidyAmount.setCustomValidity('');
}
form.querySelectorAll('input[name="subsidyType"]').forEach(radio => radio.addEventListener('change', updateSubsidy));
subsidyAmount.addEventListener('input', () => subsidyAmount.setCustomValidity(''));
updateSubsidy();

// --- Phone validation ---
const phoneInput = form.elements.phone;
const phoneError = document.querySelector('#phone-error');
function validatePhone() {
  const val = phoneInput.value.replace(/\s/g, '');
  if (val && !/^[0-9]{10}$/.test(val)) {
    phoneError.hidden = false;
    phoneInput.setCustomValidity('Enter proper no');
  } else {
    phoneError.hidden = true;
    phoneInput.setCustomValidity('');
  }
}
phoneInput.addEventListener('input', validatePhone);

// --- Live running total on components page ---
function updateLiveTotal() {
  let total = 0;
  document.querySelectorAll('.component-group').forEach(group => {
    group.querySelectorAll('.component-row').forEach(row => {
      const priceInput = row.querySelector('[data-price]');
      if (priceInput) total += Number(priceInput.value) || 0;
    });
  });
  document.querySelector('#live-total-amount').textContent = inr(total);
}

// --- Panel capacity auto-calculation ---
function updatePanelCapacity() {
  let totalW = 0;
  const panelGroup = document.querySelector('[data-component="Solar panels"]');
  if (!panelGroup) return;
  panelGroup.querySelectorAll('.component-row').forEach(row => {
    const qty = Number(row.querySelector('[data-quantity]').value) || 0;
    const cap = Number(row.querySelector('[data-capacity]')?.value) || 0;
    totalW += qty * cap;
  });
  const display = document.querySelector('#panel-total-capacity');
  display.textContent = totalW > 0 ? `Total: ${totalW.toLocaleString('en-IN')}W` : '';
}

// Listen for price/quantity/capacity changes on component rows
form.addEventListener('input', event => {
  const target = event.target;
  if (target.closest('.component-group')) {
    if (target.hasAttribute('data-price')) updateLiveTotal();
    if (target.closest('[data-component="Solar panels"]') && (target.hasAttribute('data-quantity') || target.hasAttribute('data-capacity'))) {
      updatePanelCapacity();
    }
  }
});

form.addEventListener('click', event => {
  const addButton = event.target.closest('[data-add-component]');
  if (addButton) {
    const group = addButton.closest('.component-group');
    const row = group.querySelector('.component-row').cloneNode(true);
    if (!row.querySelector('[data-description]').readOnly) row.querySelector('[data-description]').value = '';
    row.querySelectorAll('[data-capacity]').forEach(input => { input.value = ''; });
    row.querySelectorAll('[data-price]').forEach(input => { input.value = ''; });
    row.querySelector('[data-description]').required = true;
    row.querySelector('[data-quantity]').value = '1';
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'remove-component'; remove.dataset.removeComponent = '';
    remove.setAttribute('aria-label', `Remove ${group.dataset.component} row`); remove.textContent = 'Remove';
    row.append(remove);
    group.querySelector('.component-rows').append(row);
    row.querySelector('[data-description]').focus();
    updateLiveTotal();
    if (group.dataset.component === 'Solar panels') updatePanelCapacity();
  }
  const removeButton = event.target.closest('[data-remove-component]');
  if (removeButton) {
    const group = removeButton.closest('.component-group');
    removeButton.closest('.component-row').remove();
    updateLiveTotal();
    if (group && group.dataset.component === 'Solar panels') updatePanelCapacity();
  }
});

function validateStep(index) {
  if (index === 1) {
    const total = number('basicCost') + number('discomCost') + number('structureCost') + number('otherCost');
    subsidyAmount.setCustomValidity(!subsidyAmount.disabled && number('subsidyAmount') > total ? 'Subsidy amount cannot exceed project cost.' : '');
  }
  for (const input of panels[index].querySelectorAll('input, select, textarea')) {
    if (!input.checkValidity()) { input.reportValidity(); input.focus(); return false; }
  }
  return true;
}
function showStep(index) {
  currentStep = index;
  furthestStep = Math.max(furthestStep, index);
  panels.forEach((panel, i) => { panel.hidden = i !== index; });
  stepButtons.forEach((button, i) => {
    button.classList.toggle('active', i === index);
    button.disabled = i > furthestStep;
    if (i === index) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
  });
  document.querySelector('#previous-step').hidden = index === 0;
  document.querySelector('#next-step').hidden = index === panels.length - 1;
  document.querySelector('#print-proposal').hidden = index !== panels.length - 1;
  if (index === panels.length - 1) renderProposal();
  if (index !== 0 || furthestStep > 0) document.querySelector('.proposal-shell').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}
document.querySelector('#next-step').addEventListener('click', () => { if (validateStep(currentStep)) showStep(currentStep + 1); });
document.querySelector('#previous-step').addEventListener('click', () => showStep(currentStep - 1));
stepButtons.forEach(button => button.addEventListener('click', () => { const target = Number(button.dataset.step); if (target <= furthestStep) showStep(target); }));
form.addEventListener('submit', event => event.preventDefault());
function updateQuotationDates(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const part = type => Number(parts.find(value => value.type === type).value);
  const issued = new Date(Date.UTC(part('year'), part('month') - 1, part('day')));
  const validUntil = new Date(issued);
  validUntil.setUTCDate(validUntil.getUTCDate() + 15);
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' });
  document.querySelector('#quotation-date').textContent = format.format(issued);
  document.querySelector('#quotation-valid-until').textContent = format.format(validUntil);
}
window.addEventListener('beforeprint', updateQuotationDates.bind(null, undefined));
document.querySelector('#print-proposal').addEventListener('click', () => { updateQuotationDates(); window.print(); });

// Brand logo mapping — add actual logo paths in assets/brands/ when available
const BRAND_LOGOS = {
  'Luminous': 'assets/brands/luminous.png',
  'Waaree': 'assets/brands/waaree.png',
  'Adani': 'assets/brands/adani.png',
  'Premier': 'assets/brands/premier.png',
  'Tata': 'assets/brands/tata.png',
  'Okaya': 'assets/brands/okaya.png'
};

function renderProposal() {
  updateQuotationDates();

  // Brand badge — show first selected panel brand
  const brandBadge = document.querySelector('#brand-badge');
  const brandImg = document.querySelector('#brand-badge-img');
  const brandName = document.querySelector('#brand-badge-name');
  const panelGroup = document.querySelector('[data-component="Solar panels"]');
  const selectedBrand = panelGroup ? panelGroup.querySelector('[data-description]').value : '';
  if (selectedBrand && BRAND_LOGOS[selectedBrand]) {
    brandImg.src = BRAND_LOGOS[selectedBrand];
    brandImg.alt = selectedBrand + ' logo';
    brandImg.onerror = function() { this.hidden = true; };
    brandImg.hidden = false;
    brandName.textContent = selectedBrand;
    brandBadge.hidden = false;
  } else if (selectedBrand) {
    brandImg.hidden = true;
    brandName.textContent = selectedBrand;
    brandBadge.hidden = false;
  } else {
    brandBadge.hidden = true;
  }

  const kw = number('sizeKw');
  const cost = number('basicCost');
  const extras = number('discomCost') + number('structureCost') + number('otherCost');
  const total = cost + extras;
  const subsidy = form.elements.subsidyType.value === 'none' ? 0 : number('subsidyAmount');
  const effective = Math.max(0, total - subsidy);
  const custom = customTypes.has(form.elements.projectType.value);
  const generation = custom ? 0 : kw * PROPOSAL_SETTINGS.annualKwhPerKw;
  const savings = generation * number('tariff');
  document.querySelector('#summary-name').textContent = text('customerName');
  document.querySelector('#summary-project').textContent = `${kw} kW · ${text('projectType')} · ${text('projectClass')} · ${text('mounting')}`;

  // Total panel capacity in PDF
  let totalPanelW = 0;
  const panelGroupFinal = document.querySelector('[data-component="Solar panels"]');
  if (panelGroupFinal) {
    panelGroupFinal.querySelectorAll('.component-row').forEach(row => {
      const qty = Number(row.querySelector('[data-quantity]').value) || 0;
      const cap = Number(row.querySelector('[data-capacity]')?.value) || 0;
      totalPanelW += qty * cap;
    });
  }
  document.querySelector('#summary-panel-capacity').textContent = totalPanelW > 0 ? `${totalPanelW.toLocaleString('en-IN')} W (${(totalPanelW / 1000).toFixed(2)} kW)` : 'Not specified';
  document.querySelector('#summary-location').textContent = text('location');
  document.querySelector('#summary-generation').textContent = custom ? 'Site assessment needed' : `${Math.round(generation).toLocaleString('en-IN')} kWh`;
  document.querySelector('#summary-savings').textContent = custom ? 'Site assessment needed' : inr(savings);
  document.querySelector('#summary-payback').textContent = custom || savings <= 0 || total <= 0 ? 'Site assessment needed' : `${(total / savings).toFixed(1)} years`;
  document.querySelector('#summary-payback-subsidy').textContent = custom || savings <= 0 || total <= 0 ? 'Site assessment needed' : `${(effective / savings).toFixed(1)} years`;
  document.querySelector('#summary-co2').textContent = custom ? 'Site assessment needed' : `${(kw * PROPOSAL_SETTINGS.lifetimeCo2TonnesPerKw).toLocaleString('en-IN', { maximumFractionDigits: 1 })} tonnes over ${PROPOSAL_SETTINGS.lifetimeYears} years`;
  document.querySelector('#summary-trees').textContent = custom ? 'Site assessment needed' : `${Math.round(kw * PROPOSAL_SETTINGS.equivalentTreesPerKw).toLocaleString('en-IN')} trees over ${PROPOSAL_SETTINGS.lifetimeYears} years`;
  document.querySelector('#summary-price').textContent = total > 0 ? inr(total) : 'Custom quotation';
  document.querySelector('#summary-effective').textContent = total > 0 ? inr(effective) : 'To be confirmed';
  const subsidyLabel = form.elements.subsidyType.value === 'none' ? 'no subsidy' : `${form.elements.subsidyType.value} subsidy`;
  document.querySelector('#summary-price-note').textContent = `Tax-inclusive basic cost ${inr(cost)} + other costs ${inr(extras)} − selected ${subsidyLabel} ${inr(subsidy)}. Subsidy eligibility requires confirmation.`;
  const componentBox = document.querySelector('#summary-components');
  componentBox.replaceChildren();
  const entries = [];
  document.querySelectorAll('.component-group').forEach(group => {
    group.querySelectorAll('.component-row').forEach(row => {
      const description = row.querySelector('[data-description]').value.trim();
      if (!description) return;
      const quantity = Number(row.querySelector('[data-quantity]').value) || 1;
      const capacity = row.querySelector('[data-capacity]');
      const warranty = row.querySelector('[data-warranty]');
      const qualitySelect = row.querySelector('[data-quality]');
      const sizeChecks = row.querySelector('[data-size-checks]');
      const details = [description];
      if (qualitySelect) {
        details.push(qualitySelect.value);
      }
      if (sizeChecks) {
        const checked = [...sizeChecks.querySelectorAll('input[type="checkbox"]:checked')].map(cb => cb.value);
        details.push(`Sizes: ${checked.length ? checked.join(', ') : 'None selected'}`);
      } else {
        details.push(`Qty ${quantity}`);
      }
      if (capacity && capacity.value) details.push(`${capacity.value} ${capacity.dataset.unit}`);
      if (warranty) details.push(`Warranty: ${warranty.value}`);
      entries.push([group.dataset.component, details.join(' · ')]);
    });
  });
  if (entries.length) {
    const heading = document.createElement('h3'); heading.textContent = 'Planned components'; componentBox.append(heading);
    const list = document.createElement('dl');
    entries.forEach(([label,value]) => { const dt=document.createElement('dt'); dt.textContent=label; const dd=document.createElement('dd'); dd.textContent=value; list.append(dt,dd); });
    componentBox.append(list);
  }

  // Render pricing breakdown
  const pricingBox = document.querySelector('#summary-pricing-breakdown');
  pricingBox.replaceChildren();
  const priceEntries = [];
  let componentTotal = 0;
  document.querySelectorAll('.component-group').forEach(group => {
    group.querySelectorAll('.component-row').forEach(row => {
      const description = row.querySelector('[data-description]').value.trim();
      if (!description) return;
      const priceInput = row.querySelector('[data-price]');
      const price = priceInput ? Number(priceInput.value) || 0 : 0;
      if (price > 0) {
        const quantity = Number(row.querySelector('[data-quantity]').value) || 1;
        const qualitySelect = row.querySelector('[data-quality]');
        const sizeChecks = row.querySelector('[data-size-checks]');
        let descDisplay = description;
        if (qualitySelect) descDisplay += ` (${qualitySelect.value})`;
        let qtyDisplay;
        if (sizeChecks) {
          const checked = [...sizeChecks.querySelectorAll('input[type="checkbox"]:checked')].map(cb => cb.value);
          qtyDisplay = checked.length ? checked.join(', ') : '—';
        } else {
          qtyDisplay = quantity;
        }
        priceEntries.push({ component: group.dataset.component, description: descDisplay, quantity: qtyDisplay, price });
        componentTotal += price;
      }
    });
  });

  if (priceEntries.length) {
    const heading = document.createElement('h3'); heading.textContent = 'Pricing Breakdown'; pricingBox.append(heading);
    const table = document.createElement('table'); table.className = 'pricing-table';
    const thead = document.createElement('thead');
    thead.innerHTML = '<tr><th>Sr.</th><th>Component</th><th>Description</th><th>Qty / Size</th><th class="text-right">Amount (₹)</th></tr>';
    table.append(thead);
    const tbody = document.createElement('tbody');
    priceEntries.forEach((entry, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i + 1}</td><td>${entry.component}</td><td>${entry.description}</td><td>${entry.quantity}</td><td class="text-right">${inr(entry.price)}</td>`;
      tbody.append(tr);
    });
    table.append(tbody);
    const tfoot = document.createElement('tfoot');
    // Component subtotal
    const subRow = document.createElement('tr'); subRow.className = 'subtotal-row';
    subRow.innerHTML = `<td colspan="4">Component Subtotal</td><td class="text-right">${inr(componentTotal)}</td>`;
    tfoot.append(subRow);
    // Other charges
    const discom = number('discomCost'), structure = number('structureCost'), other = number('otherCost');
    if (discom > 0) { const r = document.createElement('tr'); r.innerHTML = `<td colspan="4">DISCOM / Net-metering charges</td><td class="text-right">${inr(discom)}</td>`; tfoot.append(r); }
    if (structure > 0) { const r = document.createElement('tr'); r.innerHTML = `<td colspan="4">Elevated structure cost</td><td class="text-right">${inr(structure)}</td>`; tfoot.append(r); }
    if (other > 0) { const r = document.createElement('tr'); r.innerHTML = `<td colspan="4">Other costs</td><td class="text-right">${inr(other)}</td>`; tfoot.append(r); }
    // Grand total
    const grandTotal = cost + discom + structure + other;
    const totalRow = document.createElement('tr'); totalRow.className = 'grand-total-row';
    totalRow.innerHTML = `<td colspan="4"><strong>Total Project Cost</strong></td><td class="text-right"><strong>${inr(grandTotal)}</strong></td>`;
    tfoot.append(totalRow);
    // Subsidy
    if (subsidy > 0) {
      const subsidyRow = document.createElement('tr'); subsidyRow.className = 'subsidy-row';
      subsidyRow.innerHTML = `<td colspan="4">Less: ${form.elements.subsidyType.value} subsidy</td><td class="text-right">− ${inr(subsidy)}</td>`;
      tfoot.append(subsidyRow);
      const netRow = document.createElement('tr'); netRow.className = 'grand-total-row';
      netRow.innerHTML = `<td colspan="4"><strong>Net Payable</strong></td><td class="text-right"><strong>${inr(effective)}</strong></td>`;
      tfoot.append(netRow);
    }
    table.append(tfoot);
    pricingBox.append(table);
  }
}
showStep(0);
