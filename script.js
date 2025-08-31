let reportData = {};

function initializeReportData() {
    reportData = {
        specimen: {
            primarySpecimen: { type: '', dimensions: {} },
            comprising: [],
            comments: '',
            lymphNodes: {
                regional: [],
                nonRegional: []
            },
            otherSpecimens: []
        },
        grossFindings: {
            orientation: '',
            tumorIdentified: '',
            tumorCount: '',
            tumorFocality: '',
            numberOfTumors: 0,
            tumors: []
        },
        margins: {
            notAssessable: false,
            marginList: []
        },
        lymphNodes: {
            regional: [],
            nonRegional: []
        },
        histology: {
            tumorIdentified: '',
            morphology: '',
            tumors: [],
            otherFeatures: {
                regressionGrade: '',
                necrosis: '',
                perineuralInvasion: { status: '', locations: [] },
                vascularInvasion: { status: '', locations: [] },
                lymphovascularInvasion: '',
                additionalFindings: ''
            },
            otherFindings: []
        },
        immunohistochemistry: [],
        impression: {
            sites: [],
            comments: ''
        }
    };
}
initializeReportData();


// Specimen comprising options
const comprisingOptions = {
    'adrenalectomy-partial': ['Adrenal gland - R/L'],
    'adrenalectomy-total': ['Adrenal gland - R/L'],
    'partial-nephrectomy': ['Kidney - R/L'],
    'radical-nephrectomy': ['Kidney en block - R/L', 'Adrenal', 'Ureter', 'Renal artery', 'Renal vein', 'Inferior vena cava'],
    'total-nephrectomy': ['Kidney'],
    'nephroureterectomy': ['Kidney', 'Ureter', 'Urinary bladder'],
    'segmental-ureterectomy': ['Ureter'],
    'total-ureterectomy': ['Ureter', 'Urinary bladder']
};

// Margin options based on specimen type
const marginOptions = {
    'partial-nephrectomy': ['Renal parenchymal resection margin', 'Perinephric fat margin'],
    'radical-nephrectomy': ['Renal artery margin', 'Renal vein margin', 'Ureteral margin', 'Gerota\'s fascial margin'],
    'nephroureterectomy': ['Renal artery margin', 'Renal vein margin', 'Bladder cuff margin', 'Gerota\'s fascial margin'],
    'segmental-ureterectomy': ['Proximal ureteral margin', 'Distal ureteral margin'],
    'total-ureterectomy': ['Proximal ureteral margin', 'Bladder cuff margin'],
    'adrenalectomy-partial': ['Adrenal resection margin'],
    'adrenalectomy-total': ['Adrenal vascular margin', 'Soft tissue margin']
};

// Tab switching
document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        const tabName = this.getAttribute('data-tab');
        
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.querySelectorAll('.nav-tab').forEach(navTab => navTab.classList.remove('active'));
        
        document.getElementById(tabName + '-tab').classList.add('active');
        this.classList.add('active');
    });
});

// Specimen type change handler
document.getElementById('specimen-type').addEventListener('change', function() {
    const specimenType = this.value;
    const comprisingDiv = document.getElementById('comprising-options');
    const dimensionFieldsDiv = document.getElementById('dimension-fields');
    
    comprisingDiv.innerHTML = '';
    dimensionFieldsDiv.innerHTML = '';
    
    if (specimenType && comprisingOptions[specimenType]) {
        comprisingOptions[specimenType].forEach(option => {
            const checkboxItem = document.createElement('label');
            checkboxItem.className = 'checkbox-item';
            checkboxItem.innerHTML = `
                <input type="checkbox" value="${option}" class="comprising-checkbox">
                ${option}
            `;
            comprisingDiv.appendChild(checkboxItem);
        });
        
        document.querySelectorAll('.comprising-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', updateDimensionFields);
        });
        
        updateMarginsForSpecimenType(specimenType);
    }
});

// Update dimension fields
function updateDimensionFields() {
    const dimensionFieldsDiv = document.getElementById('dimension-fields');
    const checkedOptions = document.querySelectorAll('.comprising-checkbox:checked');
    
    dimensionFieldsDiv.innerHTML = checkedOptions.length > 0 ? '<label>Measuring (cm)</label>' : '';
    
    checkedOptions.forEach(option => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'dimension-input';
        fieldDiv.style.marginBottom = '10px';
        fieldDiv.dataset.structureName = option.value;
        
        if (option.value === 'Ureter' && document.getElementById('specimen-type').value === 'segmental-ureterectomy') {
            fieldDiv.innerHTML = `
                <span style="min-width: 150px;">${option.value}:</span>
                <label>Length:</label>
                <input type="number" step="0.1" placeholder="Length" data-dim="length">
                <label>Diameter:</label>
                <input type="number" step="0.1" placeholder="Diameter" data-dim="diameter">
            `;
        } else {
            fieldDiv.innerHTML = `
                <span style="min-width: 150px;">${option.value}:</span>
                <input type="number" step="0.1" placeholder="Length" data-dim="length">
                <span>x</span>
                <input type="number" step="0.1" placeholder="Width" data-dim="width">
                <span>x</span>
                <input type="number" step="0.1" placeholder="Height" data-dim="height">
            `;
        }
        dimensionFieldsDiv.appendChild(fieldDiv);
    });
}

// Update margins table based on specimen type
function updateMarginsForSpecimenType(specimenType) {
    const tbody = document.querySelector('#margins-table tbody');
    tbody.innerHTML = '';
    
    if (marginOptions[specimenType]) {
        marginOptions[specimenType].forEach(margin => addMarginRow(margin));
    }
}

function addMarginRow(marginName = '', data = {}) {
    const tbody = document.querySelector('#margins-table tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${marginName ? marginName : '<input type="text" placeholder="Margin name">'}</td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="involved">Involved</option>
                <option value="close">Close</option>
                <option value="free">Free</option>
            </select>
        </td>
        <td><input type="number" step="0.1" placeholder="Distance"></td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="radial">Radial</option>
                <option value="shaved">Shaved</option>
            </select>
        </td>
        <td><input type="text" placeholder="Comments"></td>
        <td><input type="text" placeholder="Section"></td>
        <td><button class="btn btn-remove remove-margin-btn">Remove</button></td>
    `;
    
    if(data.involvement) row.cells[1].querySelector('select').value = data.involvement;
    if(data.distance) row.cells[2].querySelector('input').value = data.distance;
    if(data.sampling) row.cells[3].querySelector('select').value = data.sampling;
    if(data.comments) row.cells[4].querySelector('input').value = data.comments;
    if(data.section) row.cells[5].querySelector('input').value = data.section;
    
    tbody.appendChild(row);
    
    row.querySelector('.remove-margin-btn').addEventListener('click', function() {
        row.remove();
    });
}

// Tumor identified change handler
document.getElementById('tumor-identified').addEventListener('change', function() {
    const tumorCount = document.getElementById('tumor-count').parentElement;
    
    if (this.value === 'identified') {
        tumorCount.style.display = 'block';
    } else {
        tumorCount.style.display = 'none';
        document.getElementById('tumor-details-container').innerHTML = '';
        document.getElementById('tumor-count').value = '';
        document.getElementById('tumor-number-field').style.display = 'none';
        document.getElementById('tumor-focality-field').style.display = 'none';
    }
});

// Tumor count change handler
document.getElementById('tumor-count').addEventListener('change', function() {
    const tumorNumberField = document.getElementById('tumor-number-field');
    const tumorFocalityField = document.getElementById('tumor-focality-field');
    const container = document.getElementById('tumor-details-container');
    
    container.innerHTML = '';
    
    if (this.value === 'single') {
        tumorNumberField.style.display = 'none';
        tumorFocalityField.style.display = 'block';
        createGrossTumorForm(1);
    } else if (this.value === 'multiple') {
        tumorNumberField.style.display = 'block';
        tumorFocalityField.style.display = 'none';
        const numberOfTumors = parseInt(document.getElementById('tumor-number').value) || 2;
        for (let i = 1; i <= numberOfTumors; i++) {
            createGrossTumorForm(i);
        }
    } else {
         tumorNumberField.style.display = 'none';
         tumorFocalityField.style.display = 'none';
    }
});

// Tumor number change handler
document.getElementById('tumor-number').addEventListener('input', function() {
    const numberOfTumors = parseInt(this.value) || 2;
    const container = document.getElementById('tumor-details-container');
    container.innerHTML = '';
    
    for (let i = 1; i <= numberOfTumors; i++) {
        createGrossTumorForm(i);
    }
});

// Create gross tumor form
function createGrossTumorForm(tumorNumber) {
    const container = document.getElementById('tumor-details-container');
    const tumorDiv = document.createElement('div');
    tumorDiv.className = 'section';
    tumorDiv.dataset.tumorNumber = tumorNumber;
    
    collectFormData(); // Ensure reportData is up-to-date
    const comprisingStructures = reportData.specimen.comprising || [];
    
    tumorDiv.innerHTML = `
        <div class="row-header">
            <h3>Tumor ${tumorNumber} Details</h3>
            <span class="tumor-badge">Tumor #${tumorNumber}</span>
        </div>
        
        <div class="form-group">
            <label>Structures Involved</label>
            ${comprisingStructures.length > 0 ? comprisingStructures.map((structure, index) => `
                <div class="structure-item" id="structure-${tumorNumber}-${index}">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${structure}</strong>
                            <select style="margin-left: 10px;" class="structure-involvement-status">
                                <option value="">Select</option>
                                <option value="involved">Involved by tumor</option>
                                <option value="not-involved">Not involved by tumor</option>
                                <option value="uncertain">Uncertain</option>
                            </select>
                        </div>
                        <label class="epicentre-checkbox">
                            <input type="radio" name="epicentre-${tumorNumber}" value="${structure}">
                            Is epicentre?
                        </label>
                    </div>
                    <input type="text" placeholder="Section numbers" class="structure-section-no" style="margin-top: 5px;">
                </div>
            `).join('') : '<p class="help-text">Select comprising structures in the "Specimen Received" tab first.</p>'}
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Tumor/Lesion Site</label>
                <div class="checkbox-group" data-field="lesionSite">
                    ${['upper-pole', 'mid-pole', 'lower-pole', 'upper-mid', 'mid-lower', 'renal-pelvis', 'proximal-ureter', 'mid-ureter', 'distal-ureter', 'right-adrenal', 'left-adrenal']
                    .map(site => `<label class="checkbox-item"><input type="checkbox" value="${site.replace(/-/g, ' ')}">${site.replace(/-/g, ' ')}</label>`).join('')}
                </div>
            </div>
            
            <div class="form-group">
                <label>Tumor Size (cm)</label>
                <div class="dimension-input" data-field="tumorSize">
                    <input type="number" step="0.1" placeholder="Length" data-dim="length">
                    <span>x</span>
                    <input type="number" step="0.1" placeholder="Width" data-dim="width">
                    <span>x</span>
                    <input type="number" step="0.1" placeholder="Height" data-dim="height">
                </div>
            </div>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Gross Appearance</label>
                <div class="checkbox-group" data-field="grossAppearance">
                     ${['circumscribed', 'infiltrative', 'solid', 'solid-cystic', 'cystic', 'multilocular-cysts', 'whorled', 'hemorrhagic', 'necrotic', 'variegated']
                    .map(app => `<label class="checkbox-item"><input type="checkbox" value="${app}">${app}</label>`).join('')}
                </div>
            </div>
            
            <div class="form-group">
                <label>Tumor/Lesion Extent</label>
                <div class="checkbox-group" data-field="lesionExtent">
                    ${['limited-kidney', 'extends-perinephric', 'extends-gerota', 'involves-sinus', 'involves-pelvi-calyceal', 'extends-major-vein', 'extends-adrenal', 'limited-ureter', 'involves-ureter', 'confined-adrenal-cortex', 'invades-adrenal-capsule', 'invades-adjacent']
                    .map(ext => `<label class="checkbox-item"><input type="checkbox" value="${ext.replace(/-/g, ' ')}">${ext.replace(/-/g, ' ')}</label>`).join('')}
                </div>
            </div>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Necrosis</label>
                <select data-field="necrosis">
                    <option value="">Select</option>
                    <option value="without">Without</option>
                    <option value="focal">Focal</option>
                    <option value="extensive">Extensive</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Section Numbers</label>
                <input type="text" placeholder="Enter section numbers" data-field="sectionNumbers">
            </div>
        </div>
        
        <div class="form-group">
            <label>Adjacent Adrenal</label>
            <div class="form-row">
                <div>
                    <select data-field="adjacentAdrenal_status">
                        <option value="">Select</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                </div>
                <div>
                    <label>If present, gross appearance:</label>
                    <select data-field="adjacentAdrenal_appearance">
                        <option value="">Select</option>
                        <option value="unremarkable">Unremarkable</option>
                        <option value="infiltrated">Infiltrated by tumor</option>
                        <option value="not-infiltrated">Not infiltrated by tumor</option>
                    </select>
                </div>
            </div>
        </div>
        
        <div class="form-group">
            <label>Adjacent Kidney</label>
            <select data-field="adjacentKidney">
                <option value="">Select</option>
                <option value="unremarkable">Unremarkable</option>
                <option value="involved">Involved by tumor</option>
            </select>
        </div>
        
        <div class="form-group">
            <label>Ureter</label>
            <select data-field="ureter">
                <option value="">Select</option>
                <option value="unremarkable">Unremarkable</option>
                <option value="involved">Involved by tumor</option>
            </select>
        </div>
    `;
    
    container.appendChild(tumorDiv);
    
    tumorDiv.querySelectorAll(`input[name="epicentre-${tumorNumber}"]`).forEach(radio => {
        radio.addEventListener('change', function() {
            tumorDiv.querySelectorAll('.structure-item').forEach(item => item.classList.remove('epicentre'));
            if (this.checked) {
                this.closest('.structure-item').classList.add('epicentre');
            }
        });
    });
}

// Histology handlers
document.getElementById('histology-tumor-identified').addEventListener('change', function() {
    const morphologyGroup = document.getElementById('histology-morphology').parentElement;
    
    if (this.value === 'yes' || this.value === 'residual-viable') {
        morphologyGroup.style.display = 'block';
    } else {
        morphologyGroup.style.display = 'none';
        document.getElementById('histology-details-container').innerHTML = '';
    }
});

document.getElementById('histology-morphology').addEventListener('change', function() {
    const container = document.getElementById('histology-details-container');
    container.innerHTML = '';
    
    if (this.value) {
        collectFormData();
        const numberOfTumors = reportData.grossFindings.tumors.length || 1;
        
        if (this.value === 'similar') {
            createHistologyForm(1, numberOfTumors);
        } else {
            for (let i = 1; i <= numberOfTumors; i++) {
                createHistologyForm(i, 1);
            }
        }
    }
});

// Create histology form
function createHistologyForm(histologyNumber, tumorCount) {
    const container = document.getElementById('histology-details-container');
    const histDiv = document.createElement('div');
    histDiv.className = 'section';
    
    collectFormData();
    const epicentres = reportData.grossFindings.tumors.map(t => t.epicentre).filter(Boolean);
    
    histDiv.innerHTML = `
        <div class="row-header">
            <h3>Histology ${histologyNumber} Details ${this.value === 'similar' ? '(Applies to all tumors)' : ''}</h3>
            <span class="tumor-badge">Histology #${histologyNumber}</span>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Tumor Location (Epicenter)</label>
                <select>
                    <option value="">Select</option>
                    ${[...new Set(epicentres)].map(ep => `<option value="${ep}">${ep}</option>`).join('')}
                </select>
            </div>
            
            <div class="form-group">
                <label>Primary or Metastatic</label>
                <select>
                    <option value="">Select</option>
                    <option value="primary">Primary</option>
                    <option value="metastatic">Metastatic</option>
                    <option value="cannot-ascertain">Cannot ascertain</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Tumor Extent</label>
                <select>
                    <option value="">Select</option>
                    <option value="unifocal">Unifocal</option>
                    <option value="multifocal">Multifocal</option>
                </select>
            </div>
        </div>
        
        <div class="form-group">
            <label>Involvement of Other Structures</label>
            <div class="checkbox-group">
                ${reportData.specimen.comprising.map(structure => 
                    `<label class="checkbox-item">
                        <input type="checkbox" value="${structure}">
                        ${structure}
                    </label>`
                ).join('')}
            </div>
        </div>
        
        <div class="form-group">
            <label>Tumor Type</label>
            <select id="tumor-type-${histologyNumber}">
                <option value="">Select</option>
                <option value="renal-ureteric">Renal and ureteric epithelial neoplasm</option>
                <option value="adrenal">Adrenal neoplasm</option>
                <option value="paediatric">Paediatric neoplasm</option>
                <option value="neuroendocrine">Neuroendocrine neoplasm</option>
                <option value="sarcoma">Sarcoma</option>
                <option value="other">Other</option>
            </select>
        </div>
        
        <div id="tumor-type-details-${histologyNumber}">
            <!-- Dynamically populated based on tumor type -->
        </div>
    `;
    
    container.appendChild(histDiv);
    
    document.getElementById(`tumor-type-${histologyNumber}`).addEventListener('change', function() {
        updateTumorTypeFields(this.value, histologyNumber);
    });
}

// Update tumor type specific fields
function updateTumorTypeFields(tumorType, histologyNumber) {
    const detailsDiv = document.getElementById(`tumor-type-details-${histologyNumber}`);
    
    switch(tumorType) {
        case 'renal-ureteric':
            detailsDiv.innerHTML = getRenalUreteticFields(histologyNumber);
            break;
        case 'adrenal':
            detailsDiv.innerHTML = getAdrenalFields(histologyNumber);
            setupWeissScoreCalculation(histologyNumber);
            break;
        case 'paediatric':
            detailsDiv.innerHTML = getPaediatricFields(histologyNumber);
            break;
        case 'neuroendocrine':
            detailsDiv.innerHTML = getNeuroendocrineFields(histologyNumber);
            break;
        case 'sarcoma':
            detailsDiv.innerHTML = getSarcomaFields(histologyNumber);
            setupFNCLCGrading(histologyNumber);
            break;
        case 'other':
            detailsDiv.innerHTML = getOtherTumorFields(histologyNumber);
            break;
        default:
            detailsDiv.innerHTML = '';
    }
}

// Get renal and ureteric epithelial neoplasm fields
function getRenalUreteticFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Histological Type</label>
                <div class="checkbox-group">
                    <label class="checkbox-item">
                        <input type="checkbox" value="clear-cell-rcc">Clear cell renal cell carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="papillary-rcc">Papillary renal cell carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="papillary-rcc-type1">Papillary RCC, Type 1
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="papillary-rcc-type2">Papillary RCC, Type 2
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="chromophobe-rcc">Chromophobe renal cell carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="sarcomatoid-rcc">Sarcomatoid renal cell carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="collecting-duct">Collecting duct carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="mit-family">MiT family translocation RCC
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="mucinous-tubular">Mucinous tubular and spindle RCC
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="papillary-urothelial">Papillary urothelial carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="squamous">Squamous carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="adenocarcinoma">Adenocarcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="carcinoma-in-situ">Carcinoma in-situ
                    </label>
                </div>
            </div>
            
            <div class="form-group">
                <label>Tumor Grade</label>
                <select>
                    <option value="">Select</option>
                    <option value="cannot-assess">Cannot Assess</option>
                    <option value="who-isup-1">WHO-ISUP Grade 1</option>
                    <option value="who-isup-2">WHO-ISUP Grade 2</option>
                    <option value="who-isup-3">WHO-ISUP Grade 3</option>
                    <option value="who-isup-4">WHO-ISUP Grade 4</option>
                    <option value="fuhrman-1">Fuhrman nuclear grade 1</option>
                    <option value="fuhrman-2">Fuhrman nuclear grade 2</option>
                    <option value="fuhrman-3">Fuhrman nuclear grade 3</option>
                    <option value="fuhrman-4">Fuhrman nuclear grade 4</option>
                    <option value="well">Well differentiated</option>
                    <option value="moderate">Moderately differentiated</option>
                    <option value="poor">Poorly differentiated</option>
                    <option value="undifferentiated">Undifferentiated</option>
                    <option value="low">Low grade</option>
                    <option value="intermediate">Intermediate grade</option>
                    <option value="high">High grade</option>
                </select>
            </div>
        </div>
        
        <div class="form-group">
            <label>Tumor Extent</label>
            <div class="checkbox-group">
                <label class="checkbox-item">
                    <input type="checkbox" value="limited-kidney">Limited to kidney
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-capsule">Invades renal capsule
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="extends-perinephric">Extends into the perinephric tissue
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="extends-gerota">Extends beyond Gerota's fascia
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="involves-sinus">Involves renal sinus
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="involves-pelvi-calyceal">Involves pelvi-calyceal system
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="direct-adrenal">Direct infiltration in the adrenal (T4)
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="non-contiguous-adrenal">Non-contiguous involvement of adrenal (M1)
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-subepithelial">Invades subepithelial connective tissue
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-muscularis">Invades muscularis propria
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-periureteral">Invades periureteral fat
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-peripelvic">Invades peripelvic fat
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-renal-parenchyma">Invades renal parenchyma
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-perinephric-through">Invades perinephric fat through the kidney
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-adjacent">Invades adjacent organs
                </label>
            </div>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Microscopic Tumor Size (if different from gross)</label>
                <input type="text" placeholder="Size in cm">
            </div>
            
            <div class="form-group">
                <label>Tumor Growth Pattern</label>
                <div class="checkbox-group">
                    <label class="checkbox-item">
                        <input type="checkbox" value="papillary">Papillary
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="solid">Solid
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="nested">Nested
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="sheets">Sheets
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="flat">Flat
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="ulcerated">Ulcerated
                    </label>
                </div>
            </div>
        </div>
        
        <div class="form-group">
            <label>Associated Epithelial Lesion</label>
            <select>
                <option value="">Select</option>
                <option value="carcinoma-in-situ-pelvis">Carcinoma in-situ of renal pelvis</option>
                <option value="urothelial-papilloma">Urothelial papilloma</option>
                <option value="inverted-papilloma">Inverted urothelial papilloma</option>
                <option value="punlmp">PUNLMP</option>
                <option value="urothelial-proliferation">Urothelial proliferation of uncertain malignant potential</option>
                <option value="urothelial-dysplasia-high">Urothelial dysplasia - high grade</option>
                <option value="urothelial-dysplasia-low">Urothelial dysplasia - low grade</option>
            </select>
        </div>
    `;
}

// Get adrenal neoplasm fields
function getAdrenalFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Histological Type</label>
                <div class="checkbox-group">
                    <label class="checkbox-item">
                        <input type="checkbox" value="adrenal-cortical-carcinoma">Adrenal cortical carcinoma
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="adrenal-cortical-oncocytic">Adrenal cortical carcinoma - oncocytic type
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="adrenal-cortical-sarcomatoid">Adrenal cortical carcinoma - sarcomatoid type
                    </label>
                    <label class="checkbox-item">
                        <input type="checkbox" value="pheochromocytoma">Pheochromocytoma
                    </label>
                </div>
            </div>
            
            <div class="form-group">
                <label>Tumor Grade</label>
                <select>
                    <option value="">Select</option>
                    <option value="cannot-assess">Cannot Assess</option>
                    <option value="well">Well differentiated</option>
                    <option value="moderate">Moderately differentiated</option>
                    <option value="poor">Poorly differentiated</option>
                    <option value="undifferentiated">Undifferentiated</option>
                    <option value="low">Low grade (<20 mitoses/50hpf)</option>
                    <option value="high">High grade (>20 mitoses/50hpf)</option>
                </select>
            </div>
        </div>
        
        <div class="weiss-criteria">
            <h4>Modified Weiss Criteria</h4>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Mitotic Rate (per 50 hpf)</label>
                    <input type="number" id="weiss-mitotic-${histologyNumber}" min="0">
                </div>
                
                <div class="form-group">
                    <label>Clear Cytoplasm</label>
                    <select id="weiss-cytoplasm-${histologyNumber}">
                        <option value="">Select</option>
                        <option value="less-25"><25%</option>
                        <option value="more-25">>25%</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Atypical Mitosis</label>
                    <select id="weiss-atypical-${histologyNumber}">
                        <option value="">Select</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Necrosis</label>
                    <select id="weiss-necrosis-${histologyNumber}">
                        <option value="">Select</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Capsular Invasion</label>
                    <select id="weiss-capsular-${histologyNumber}">
                        <option value="">Select</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                </div>
            </div>
            
            <div class="weiss-score" id="weiss-score-${histologyNumber}">
                Modified Weiss Score: 0
            </div>
        </div>
        
        <div class="form-group">
            <label>Extent of Tumor</label>
            <div class="checkbox-group">
                <label class="checkbox-item">
                    <input type="checkbox" value="confined-cortex">Confined to adrenal cortex without invasion of tumor capsule
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-into-capsule">Invades into the adrenal capsule
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-through-capsule">Invades through the adrenal capsule
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="invades-extra-adrenal">Invades extra-adrenal structure
                </label>
            </div>
        </div>
        
        <div class="form-group">
            <label>Tumor Growth Pattern</label>
            <div class="checkbox-group">
                <label class="checkbox-item">
                    <input type="checkbox" value="papillary">Papillary
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="solid">Solid
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="sheets">Sheets
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="flat">Flat
                </label>
                <label class="checkbox-item">
                    <input type="checkbox" value="ulcerated">Ulcerated
                </label>
            </div>
        </div>
    `;
}

// Get paediatric neoplasm fields
function getPaediatricFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Histological Type</label>
                <select id="paediatric-type-${histologyNumber}">
                    <option value="">Select</option>
                    <option value="wilms">Wilms tumor</option>
                    <option value="nephrogenic-rest">Nephrogenic rest only</option>
                    <option value="congenital-mesoblastic">Congenital mesoblastic nephroma</option>
                    <option value="clear-cell-sarcoma">Clear cell sarcoma of kidney</option>
                    <option value="rhabdoid">Rhabdoid tumor of kidney</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Tumor Grade</label>
                <select>
                    <option value="">Select</option>
                    <option value="favourable">Favourable histology</option>
                    <option value="unfavourable">Unfavourable histology</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Anaplasia</label>
                <select>
                    <option value="">Select</option>
                    <option value="no-anaplasia">No anaplasia</option>
                    <option value="focal">Focal anaplasia</option>
                    <option value="diffuse">Diffuse anaplasia</option>
                </select>
            </div>
        </div>
        
        <div id="paediatric-subtype-${histologyNumber}"></div>
    `;
}

// Setup Weiss score calculation
function setupWeissScoreCalculation(histologyNumber) {
    const calculateWeiss = () => {
        let score = 0;
        
        const mitotic = parseInt(document.getElementById(`weiss-mitotic-${histologyNumber}`).value) || 0;
        if (mitotic > 5) score += 2; 
        
        if (document.getElementById(`weiss-cytoplasm-${histologyNumber}`).value === 'less-25') score += 2; 
        
        if (document.getElementById(`weiss-atypical-${histologyNumber}`).value === 'present') score += 1;
        
        if (document.getElementById(`weiss-necrosis-${histologyNumber}`).value === 'present') score += 1;
        
        if (document.getElementById(`weiss-capsular-${histologyNumber}`).value === 'present') score += 1;
        
        document.getElementById(`weiss-score-${histologyNumber}`).textContent = `Modified Weiss Score: ${score}`;
    };
    
    document.getElementById(`weiss-mitotic-${histologyNumber}`).addEventListener('input', calculateWeiss);
    document.getElementById(`weiss-cytoplasm-${histologyNumber}`).addEventListener('change', calculateWeiss);
    document.getElementById(`weiss-atypical-${histologyNumber}`).addEventListener('change', calculateWeiss);
    document.getElementById(`weiss-necrosis-${histologyNumber}`).addEventListener('change', calculateWeiss);
    document.getElementById(`weiss-capsular-${histologyNumber}`).addEventListener('change', calculateWeiss);
}

// Get neuroendocrine fields
function getNeuroendocrineFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Histological Type</label>
                <select>
                    <option value="">Select</option>
                    <option value="well-differentiated">Well differentiated neuroendocrine tumor (carcinoid)</option>
                    <option value="poorly-differentiated">Poorly differentiated neuroendocrine carcinoma</option>
                    <option value="small-cell">Small cell carcinoma</option>
                    <option value="large-cell">Large cell neuroendocrine carcinoma</option>
                    <option value="mixed">Mixed neuroendocrine-non-neuroendocrine neoplasms</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Mitoses/2mm²</label>
                <input type="number" placeholder="Enter count">
            </div>
            
            <div class="form-group">
                <label>MIB1 (%)</label>
                <input type="number" placeholder="Enter percentage">
            </div>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>WHO Tumor Grade</label>
                <select>
                    <option value="">Select</option>
                    <option value="cannot-assess">Cannot Assess</option>
                    <option value="grade-I">Grade I</option>
                    <option value="grade-II">Grade II</option>
                    <option value="grade-III">Grade III</option>
                </select>
                <p class="help-text">
                    Grade I: <2 mitoses/10hpf and MIB1 ≤2%<br>
                    Grade II: 2-20 mitoses/10hpf or MIB1 3-20%<br>
                    Grade III: >20 mitoses/10hpf or MIB1 >20%
                </p>
            </div>
            
            <div class="form-group">
                <label>Necrosis</label>
                <select>
                    <option value="">Select</option>
                    <option value="cannot-assess">Cannot assess</option>
                    <option value="absent">Absent</option>
                    <option value="present">Present</option>
                    <option value="focal">Focal</option>
                    <option value="extensive">Extensive</option>
                </select>
            </div>
        </div>
    `;
}

// Get sarcoma fields
function getSarcomaFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-group">
            <label>Histological Diagnosis</label>
            <input type="text" placeholder="Enter diagnosis">
        </div>
        
        <h4>FNCLC Grading</h4>
        <div class="form-row">
            <div class="form-group">
                <label>Tumor Differentiation</label>
                <select id="fnclc-diff-${histologyNumber}">
                    <option value="0">Select</option>
                    <option value="1">1 - Resembles normal adult mesenchymal tissue</option>
                    <option value="2">2 - Histologic typing is certain</option>
                    <option value="3">3 - Synovial sarcoma, osteosarcoma, Ewing's, etc.</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Mitotic Count per 10hpf</label>
                <select id="fnclc-mitotic-${histologyNumber}">
                    <option value="0">Select</option>
                    <option value="1">1 - (0-9 mitoses)</option>
                    <option value="2">2 - (10-19 mitoses)</option>
                    <option value="3">3 - (≥20 mitoses)</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Tumor Necrosis</label>
                <select id="fnclc-necrosis-${histologyNumber}">
                    <option value="">Select</option>
                    <option value="0">0 - No necrosis</option>
                    <option value="1">1 - <50% necrosis</option>
                    <option value="2">2 - ≥50% necrosis</option>
                </select>
            </div>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Total Score</label>
                <input type="text" id="fnclc-total-${histologyNumber}" readonly>
            </div>
            
            <div class="form-group">
                <label>Tumor Grade</label>
                <input type="text" id="fnclc-grade-${histologyNumber}" readonly>
                <p class="help-text">
                    Grade 1: 2-3 points<br>
                    Grade 2: 4-5 points<br>
                    Grade 3: 6-8 points
                </p>
            </div>
        </div>
    `;
}

// Setup FNCLC grading
function setupFNCLCGrading(histologyNumber) {
    const calculateFNCLC = () => {
        const diff = parseInt(document.getElementById(`fnclc-diff-${histologyNumber}`).value) || 0;
        const mitotic = parseInt(document.getElementById(`fnclc-mitotic-${histologyNumber}`).value) || 0;
        const necrosis = parseInt(document.getElementById(`fnclc-necrosis-${histologyNumber}`).value) || 0;
        
        const total = diff + mitotic + necrosis;
        
        document.getElementById(`fnclc-total-${histologyNumber}`).value = total > 0 ? total : '';
        
        let grade = '';
        if (total >= 2 && total <= 3) grade = 'Grade 1';
        else if (total >= 4 && total <= 5) grade = 'Grade 2';
        else if (total >= 6 && total <= 8) grade = 'Grade 3';
        
        document.getElementById(`fnclc-grade-${histologyNumber}`).value = grade;
    };
    
    document.getElementById(`fnclc-diff-${histologyNumber}`).addEventListener('change', calculateFNCLC);
    document.getElementById(`fnclc-mitotic-${histologyNumber}`).addEventListener('change', calculateFNCLC);
    document.getElementById(`fnclc-necrosis-${histologyNumber}`).addEventListener('change', calculateFNCLC);
}

// Get other tumor fields
function getOtherTumorFields(histologyNumber) {
    return `
        <div class="form-group">
            <label>Histological Description</label>
            <textarea placeholder="Enter description"></textarea>
        </div>
        
        <div class="form-group">
            <label>Histological Diagnosis</label>
            <input type="text" placeholder="Enter diagnosis">
        </div>
    `;
}

// Perineural invasion handler
document.getElementById('perineural-invasion').addEventListener('change', function() {
    const locationDiv = document.getElementById('perineural-location');
    locationDiv.style.display = ['present', 'focal', 'extensive'].includes(this.value) ? 'block' : 'none';
});

// Vascular invasion handler
document.getElementById('vascular-invasion').addEventListener('change', function() {
    const locationDiv = document.getElementById('vascular-location');
    locationDiv.style.display = this.value === 'present' ? 'block' : 'none';
});

// Add margin button handler
document.getElementById('add-margin-btn').addEventListener('click', () => addMarginRow());

// Add IHC marker handler
document.getElementById('add-ihc-marker').addEventListener('click', function() {
    const tbody = document.querySelector('#ihc-markers-table tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td><input type="text" placeholder="Marker name"></td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="non-contributory">Non contributory</option>
                <option value="negative">Negative</option>
                <option value="positive">Positive</option>
            </select>
        </td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="focal">Focal</option>
                <option value="diffuse">Diffuse</option>
            </select>
            <input type="number" placeholder="%" min="0" max="100" style="width: 60px; margin-left: 5px;">
        </td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="weak">Weak</option>
                <option value="moderate">Moderate</option>
                <option value="strong">Strong</option>
            </select>
        </td>
        <td>
            <select>
                <option value="">Select</option>
                <option value="cytoplasmic">Cytoplasmic</option>
                <option value="membranous">Membranous</option>
                <option value="nuclear">Nuclear</option>
            </select>
        </td>
        <td><input type="text" placeholder="Comment"></td>
        <td><button class="btn btn-remove">Remove</button></td>
    `;
    tbody.appendChild(row);
    
    row.querySelector('.btn-remove').addEventListener('click', function() {
        row.remove();
    });
});

// Add impression site handler
document.getElementById('add-impression-site').addEventListener('click', function() {
    const container = document.getElementById('impression-sites-container');
    const siteNumber = container.children.length + 1;
    
    const siteDiv = document.createElement('div');
    siteDiv.className = 'dynamic-row';
    siteDiv.innerHTML = `
        <div class="row-header">
            <h3>Site ${siteNumber}</h3>
            <button class="btn btn-remove">Remove</button>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Site</label>
                <input type="text" placeholder="Enter site">
            </div>
            <div class="form-group">
                <label>Specimen Type</label>
                <input type="text" placeholder="Enter specimen type">
            </div>
        </div>
        
        <div class="form-group">
            <label>Diagnosis</label>
            <textarea placeholder="Enter diagnosis"></textarea>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>AJCC TNM Edition</label>
                <input type="number" placeholder="Edition">
            </div>
            <div class="form-group">
                <label>pT</label>
                <input type="text" placeholder="pT">
            </div>
            <div class="form-group">
                <label>pN</label>
                <input type="text" placeholder="pN">
            </div>
            <div class="form-group">
                <label>pM</label>
                <input type="text" placeholder="pM">
            </div>
        </div>
        
        <div class="form-group">
            <label>Resection Extent</label>
            <select>
                <option value="">Select</option>
                <option value="R0">R0</option>
                <option value="R1">R1</option>
                <option value="R2">R2</option>
                <option value="RX">RX</option>
            </select>
        </div>
    `;
    container.appendChild(siteDiv);
    
    siteDiv.querySelector('.btn-remove').addEventListener('click', function() {
        siteDiv.remove();
    });
});

// Save draft handler
document.getElementById('save-draft-btn').addEventListener('click', function() {
    collectFormData();
    localStorage.setItem('kidneyAdrenalUreterDraft', JSON.stringify(reportData));
    alert('Draft saved successfully!');
    document.getElementById('report-status').textContent = 'Draft Saved';
});

// Validate handler
document.getElementById('validate-btn').addEventListener('click', function() {
    collectFormData();
    let errors = [];
    
    if (!reportData.specimen.primarySpecimen.type) {
        errors.push('Primary specimen type is required.');
    }
    if (reportData.specimen.comprising.length === 0) {
        errors.push('At least one comprising structure must be selected.');
    }
    if (reportData.grossFindings.tumorIdentified === 'identified' && reportData.grossFindings.tumors.length === 0){
        errors.push('Tumor identified but no tumor details provided in Gross Findings.');
    }
     if (reportData.histology.tumorIdentified === 'yes' && reportData.histology.tumors.length === 0){
        errors.push('Tumor identified but no histology details provided.');
    }

    
    if (errors.length > 0) {
        alert('Validation errors:\n' + errors.join('\n'));
        document.getElementById('report-status').textContent = 'Validation Failed';
    } else {
        alert('Report validation successful!');
        document.getElementById('report-status').textContent = 'Validated';
    }
});

// Generate report handler
document.getElementById('generate-report-btn').addEventListener('click', function() {
    collectFormData();
    
    let report = `KIDNEY, ADRENAL & URETERIC TUMORS SYNOPTIC REPORT\n`;
    report += `==================================================\n\n`;

    // Specimen
    report += `SPECIMEN RECEIVED:\n`;
    report += `  Primary Specimen: ${reportData.specimen.primarySpecimen.type || 'Not specified'}\n`;
    report += `  Comprising: ${reportData.specimen.comprising.join(', ') || 'Not specified'}\n`;
    Object.entries(reportData.specimen.primarySpecimen.dimensions).forEach(([key, value]) => {
        const dims = Object.entries(value).map(([dim, val]) => val ? `${dim}: ${val}cm` : null).filter(Boolean).join(', ');
        if (dims) report += `  - ${key} Dimensions: ${dims}\n`;
    });
    report += `  Comments: ${reportData.specimen.comments || 'N/A'}\n\n`;
    
    // Gross Findings
    report += `GROSS FINDINGS:\n`;
    report += `  Specimen Orientation: ${reportData.grossFindings.orientation || 'Not specified'}\n`;
    report += `  Tumor Identified: ${reportData.grossFindings.tumorIdentified || 'Not specified'}\n`;
    if (reportData.grossFindings.tumorIdentified === 'identified') {
        report += `  Tumor Count: ${reportData.grossFindings.tumorCount || 'Not specified'}\n`;
        if(reportData.grossFindings.tumorCount === 'multiple') report += `  Number of Tumors: ${reportData.grossFindings.numberOfTumors}\n`;
        if(reportData.grossFindings.tumorCount === 'single') report += `  Focality: ${reportData.grossFindings.tumorFocality}\n`;

        reportData.grossFindings.tumors.forEach((tumor, index) => {
            report += `  \n  --- Gross Tumor #${index + 1} ---\n`;
            report += `  Epicentre: ${tumor.epicentre || 'Not specified'}\n`;
            const size = [tumor.tumorSize.length, tumor.tumorSize.width, tumor.tumorSize.height].filter(Boolean).join(' x ');
            report += `  Size: ${size ? size + ' cm' : 'N/A'}\n`;
            report += `  Lesion Site(s): ${tumor.lesionSite.join(', ') || 'N/A'}\n`;
            report += `  Gross Appearance: ${tumor.grossAppearance.join(', ') || 'N/A'}\n`;
            report += `  Lesion Extent: ${tumor.lesionExtent.join(', ') || 'N/A'}\n`;
            report += `  Necrosis: ${tumor.necrosis || 'N/A'}\n`;
        });
    }
    report += `\n`;

    // Margins
    report += `MARGINS:\n`;
    if (reportData.margins.notAssessable) {
        report += `  Margins not assessable.\n`;
    } else if (reportData.margins.marginList.length > 0) {
        reportData.margins.marginList.forEach(m => {
            if (m.name) {
                report += `  - ${m.name}: ${m.involvement || 'N/A'}, Distance: ${m.distance || 'N/A'} cm, Sampling: ${m.sampling || 'N/A'}\n`;
            }
        });
    } else {
         report += `  No margins specified.\n`;
    }
    report += `\n`;

    // Histology
    report += `HISTOLOGY:\n`;
    report += `  Tumor Identified Microscopically: ${reportData.histology.tumorIdentified || 'Not specified'}\n`;
    if(['yes', 'residual-viable'].includes(reportData.histology.tumorIdentified)) {
        report += `  Morphology Relation: ${reportData.histology.morphology || 'Not specified'}\n`;
         // NOTE: Histology tumor details not collected in this version, would be an extension.
    }
    report += `\n  Other Features:\n`;
    report += `    Perineural Invasion: ${reportData.histology.otherFeatures.perineuralInvasion.status || 'N/A'} ${reportData.histology.otherFeatures.perineuralInvasion.locations.length > 0 ? '(' + reportData.histology.otherFeatures.perineuralInvasion.locations.join(', ') + ')' : ''}\n`;
    report += `    Vascular Invasion: ${reportData.histology.otherFeatures.vascularInvasion.status || 'N/A'} ${reportData.histology.otherFeatures.vascularInvasion.locations.length > 0 ? '(' + reportData.histology.otherFeatures.vascularInvasion.locations.join(', ') + ')' : ''}\n`;
    report += `    Lymphovascular Invasion: ${reportData.histology.otherFeatures.lymphovascularInvasion || 'N/A'}\n`;
    report += `\n`;

    // Impression
    report += `IMPRESSION:\n`;
    if(reportData.impression.sites.length > 0){
         reportData.impression.sites.forEach((site, index) => {
            report += `  --- Site #${index + 1} ---\n`;
            report += `  Site: ${site.site || 'N/A'}\n`;
            report += `  Diagnosis: ${site.diagnosis || 'N/A'}\n`;
            report += `  TNM: pT:${site.pT || 'X'} pN:${site.pN || 'X'} pM:${site.pM || 'X'} (AJCC ${site.ajcc}th Ed.)\n`;
            report += `  Resection: ${site.resection || 'RX'}\n\n`;
         });
    }
    report += `  Additional Comments: ${reportData.impression.comments || 'N/A'}\n`;

    report += `\nGenerated on: ${new Date().toLocaleString()}\n`;
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Kidney_Adrenal_Ureter_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Report generated and downloaded!');
});

// Helper to get values from a checkbox group
const getCheckedValues = (selector) => Array.from(document.querySelectorAll(selector)).map(cb => cb.value);
const getCheckedValuesFromContainer = (container) => Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);

// Collect form data
function collectFormData() {
    // Re-initialize to ensure clean data collection
    initializeReportData();

    // Specimen data
    reportData.specimen.primarySpecimen.type = document.getElementById('specimen-type').value;
    reportData.specimen.comprising = getCheckedValues('.comprising-checkbox:checked');
    reportData.specimen.comments = document.getElementById('specimen-comments').value;
    
    document.querySelectorAll('#dimension-fields .dimension-input').forEach(div => {
        const structureName = div.dataset.structureName;
        reportData.specimen.primarySpecimen.dimensions[structureName] = {};
        div.querySelectorAll('input[data-dim]').forEach(input => {
            reportData.specimen.primarySpecimen.dimensions[structureName][input.dataset.dim] = input.value;
        });
    });

    // Gross findings
    const orientedRadio = document.querySelector('input[name="specimen-oriented"]:checked');
    reportData.grossFindings.orientation = orientedRadio ? orientedRadio.value : '';
    reportData.grossFindings.tumorIdentified = document.getElementById('tumor-identified').value;
    reportData.grossFindings.tumorCount = document.getElementById('tumor-count').value;
    if(reportData.grossFindings.tumorCount === 'multiple') {
         reportData.grossFindings.numberOfTumors = document.getElementById('tumor-number').value;
    }
    const focalityRadio = document.querySelector('input[name="tumor-focality"]:checked');
    if(focalityRadio) reportData.grossFindings.tumorFocality = focalityRadio.value;

    document.querySelectorAll('#tumor-details-container .section').forEach(tumorDiv => {
        const tumorData = {};
        tumorData.structuresInvolved = [];
        tumorDiv.querySelectorAll('.structure-item').forEach(item => {
            tumorData.structuresInvolved.push({
                name: item.querySelector('strong').textContent,
                status: item.querySelector('.structure-involvement-status').value,
                section: item.querySelector('.structure-section-no').value
            });
        });
        const epicentreRadio = tumorDiv.querySelector('input[name^="epicentre-"]:checked');
        tumorData.epicentre = epicentreRadio ? epicentreRadio.value : '';
        tumorData.lesionSite = getCheckedValuesFromContainer(tumorDiv.querySelector('[data-field="lesionSite"]'));
        tumorData.tumorSize = {
            length: tumorDiv.querySelector('[data-field="tumorSize"] [data-dim="length"]').value,
            width: tumorDiv.querySelector('[data-field="tumorSize"] [data-dim="width"]').value,
            height: tumorDiv.querySelector('[data-field="tumorSize"] [data-dim="height"]').value
        };
        tumorData.grossAppearance = getCheckedValuesFromContainer(tumorDiv.querySelector('[data-field="grossAppearance"]'));
        tumorData.lesionExtent = getCheckedValuesFromContainer(tumorDiv.querySelector('[data-field="lesionExtent"]'));
        tumorData.necrosis = tumorDiv.querySelector('[data-field="necrosis"]').value;
        tumorData.sectionNumbers = tumorDiv.querySelector('[data-field="sectionNumbers"]').value;
        //... collect other gross tumor fields
        reportData.grossFindings.tumors.push(tumorData);
    });
    
    // Margins
    reportData.margins.notAssessable = document.getElementById('margins-not-assessable').checked;
    document.querySelectorAll('#margins-table tbody tr').forEach(row => {
        reportData.margins.marginList.push({
            name: row.cells[0].textContent.trim() || row.cells[0].querySelector('input')?.value,
            involvement: row.cells[1].querySelector('select').value,
            distance: row.cells[2].querySelector('input').value,
            sampling: row.cells[3].querySelector('select').value,
            comments: row.cells[4].querySelector('input').value,
            section: row.cells[5].querySelector('input').value
        });
    });

    // Histology
    reportData.histology.tumorIdentified = document.getElementById('histology-tumor-identified').value;
    reportData.histology.morphology = document.getElementById('histology-morphology').value;
    
    const pni = reportData.histology.otherFeatures.perineuralInvasion;
    pni.status = document.getElementById('perineural-invasion').value;
    if (pni.status !== 'absent') pni.locations = getCheckedValues('#perineural-location input:checked');
    
    const vi = reportData.histology.otherFeatures.vascularInvasion;
    vi.status = document.getElementById('vascular-invasion').value;
    if (vi.status !== 'absent') vi.locations = getCheckedValues('#vascular-location input:checked');

    reportData.histology.otherFeatures.lymphovascularInvasion = document.getElementById('lymphovascular-invasion').value;
    reportData.histology.otherFeatures.additionalFindings = document.getElementById('additional-histological-findings').value;
    reportData.histology.otherFindings = getCheckedValues('#additional-pathologic-findings input:checked');
    
    // Immunohistochemistry
    reportData.immunohistochemistry = [];
    document.querySelectorAll('#ihc-markers-table tbody tr').forEach(row => {
        reportData.immunohistochemistry.push({
            marker: row.cells[0].querySelector('input').value,
            result: row.cells[1].querySelector('select').value,
            proportion_type: row.cells[2].querySelector('select').value,
            proportion_percent: row.cells[2].querySelector('input').value,
            intensity: row.cells[3].querySelector('select').value,
            location: row.cells[4].querySelector('select').value,
            comment: row.cells[5].querySelector('input').value,
        });
    });

    // Impression
    reportData.impression.comments = document.getElementById('impression-comments').value;
    reportData.impression.sites = [];
    document.querySelectorAll('#impression-sites-container .dynamic-row').forEach(siteDiv => {
        reportData.impression.sites.push({
            site: siteDiv.querySelector('input[placeholder="Enter site"]').value,
            specimenType: siteDiv.querySelector('input[placeholder="Enter specimen type"]').value,
            diagnosis: siteDiv.querySelector('textarea').value,
            ajcc: siteDiv.querySelector('input[placeholder="Edition"]').value,
            pT: siteDiv.querySelector('input[placeholder="pT"]').value,
            pN: siteDiv.querySelector('input[placeholder="pN"]').value,
            pM: siteDiv.querySelector('input[placeholder="pM"]').value,
            resection: siteDiv.querySelector('select').value,
        });
    });
}

// Add other specimen handler
document.getElementById('add-other-specimen').addEventListener('click', function() {
    const list = document.getElementById('other-specimens-list');
    const specimenDiv = document.createElement('div');
    specimenDiv.className = 'dynamic-row';
    specimenDiv.innerHTML = `
        <div class="row-header">
            <span>Other Specimen</span>
            <button class="btn btn-remove">Remove</button>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Specimen Type</label>
                <input type="text" placeholder="Enter specimen type">
            </div>
            <div class="form-group">
                <label>Site</label>
                <input type="text" placeholder="Enter site">
            </div>
        </div>
        <div class="form-group">
            <label>Comments</label>
            <textarea placeholder="Enter comments"></textarea>
        </div>
    `;
    list.appendChild(specimenDiv);
    
    specimenDiv.querySelector('.btn-remove').addEventListener('click', function() {
        specimenDiv.remove();
    });
});

// Add regional node handler
document.getElementById('add-regional-node').addEventListener('click', function() {
    const list = document.getElementById('regional-nodes-list');
    const nodeDiv = document.createElement('div');
    nodeDiv.className = 'dynamic-row';
    nodeDiv.innerHTML = `
        <div class="row-header">
            <span>Regional Node</span>
            <button class="btn btn-remove">Remove</button>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Node Type</label>
                <input type="text" placeholder="Enter node type">
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" placeholder="Enter location">
            </div>
        </div>
    `;
    list.appendChild(nodeDiv);
    
    nodeDiv.querySelector('.btn-remove').addEventListener('click', function() {
        nodeDiv.remove();
    });
});

// Add non-regional node handler
document.getElementById('add-non-regional-node').addEventListener('click', function() {
    const list = document.getElementById('non-regional-nodes-list');
    const nodeDiv = document.createElement('div');
    nodeDiv.className = 'dynamic-row';
    nodeDiv.innerHTML = `
        <div class="row-header">
            <span>Non-Regional Node</span>
            <button class="btn btn-remove">Remove</button>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Node Type</label>
                <input type="text" placeholder="Enter node type">
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" placeholder="Enter location">
            </div>
        </div>
    `;
    list.appendChild(nodeDiv);
    
    nodeDiv.querySelector('.btn-remove').addEventListener('click', function() {
        nodeDiv.remove();
    });
});

// Add regional specimen handler
document.getElementById('add-regional-specimen').addEventListener('click', function() {
    const container = document.getElementById('regional-nodes-container');
    const specimenNumber = container.children.length + 1;
    
    const specimenDiv = document.createElement('div');
    specimenDiv.className = 'dynamic-row';
    specimenDiv.innerHTML = `
        <div class="row-header">
            <h3>Regional Lymph Node Specimen ${specimenNumber}</h3>
            <button class="btn btn-remove">Remove</button>
        </div>
        
        <h4>Nodes</h4>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Level of Node</th>
                        <th>No. of Nodes</th>
                        <th>Size of Largest Node (cm)</th>
                        <th>Gross Involvement</th>
                        <th>Extranodal Extension</th>
                        <th>Largest Dimension of Metastases (cm)</th>
                        <th>Soft Tissue Deposit</th>
                        <th>Comment</th>
                        <th>Section No</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><input type="text" placeholder="Node level"></td>
                        <td><input type="number" placeholder="Number"></td>
                        <td><input type="number" step="0.1" placeholder="Size"></td>
                        <td>
                            <select>
                                <option value="">Select</option>
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                            </select>
                        </td>
                        <td>
                            <select>
                                <option value="">Select</option>
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                            </select>
                        </td>
                        <td><input type="number" step="0.1" placeholder="Size"></td>
                        <td>
                            <select>
                                <option value="">Select</option>
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                            </select>
                        </td>
                        <td><input type="text" placeholder="Comments"></td>
                        <td><input type="text" placeholder="Section"></td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <h4 style="margin-top: 20px;">Non-Nodal Structures</h4>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Structure</th>
                        <th>Dimensions (cm)</th>
                        <th>Gross Involvement by Tumor</th>
                        <th>Largest Dimension of Metastases (cm)</th>
                        <th>Comment</th>
                        <th>Section No</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><input type="text" placeholder="Structure"></td>
                        <td>
                            <div class="dimension-input">
                                <input type="number" step="0.1" placeholder="L">
                                <span>x</span>
                                <input type="number" step="0.1" placeholder="W">
                                <span>x</span>
                                <input type="number" step="0.1" placeholder="H">
                            </div>
                        </td>
                        <td>
                            <select>
                                <option value="">Select</option>
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                            </select>
                        </td>
                        <td><input type="number" step="0.1" placeholder="Size"></td>
                        <td><input type="text" placeholder="Comments"></td>
                        <td><input type="text" placeholder="Section"></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
    container.appendChild(specimenDiv);
    
    specimenDiv.querySelector('.btn-remove').addEventListener('click', function() {
        specimenDiv.remove();
    });
});

// Handle paediatric subtype selection
document.addEventListener('change', function(e) {
    if (e.target.id && e.target.id.startsWith('paediatric-type-')) {
        const histologyNumber = e.target.id.split('-').pop();
        const subtypeDiv = document.getElementById(`paediatric-subtype-${histologyNumber}`);
        if (!subtypeDiv) return;

        let content = '';
        
        switch(e.target.value) {
            case 'wilms':
                content = `
                    <div class="form-row">
                        <div class="form-group">
                            <label>Wilms Tumor Subtype</label>
                            <select>
                                <option value="">Select</option>
                                <option value="blastemal">Blastemal subtype</option>
                                <option value="epithelial">Epithelial subtype</option>
                                <option value="mesenchymal">Mesenchymal subtype</option>
                                <option value="biphasic">Biphasic</option>
                                <option value="triphasic">Triphasic</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label>Component Percentages</label>
                            <div class="dimension-input">
                                <label>B: <input type="number" min="0" max="100" placeholder="%"></label>
                                <label>M: <input type="number" min="0" max="100" placeholder="%"></label>
                                <label>E: <input type="number" min="0" max="100" placeholder="%"></label>
                            </div>
                        </div>
                    </div>
                `;
                break;
            
            case 'congenital-mesoblastic':
                content = `
                    <div class="form-group">
                        <label>Congenital Mesoblastic Nephroma Type</label>
                        <select>
                            <option value="">Select</option>
                            <option value="classic">Classic</option>
                            <option value="cellular">Cellular</option>
                            <option value="mixed">Mixed</option>
                        </select>
                    </div>
                `;
                break;
        }

        subtypeDiv.innerHTML = content;
        
        if (e.target.value) {
            subtypeDiv.innerHTML += `
                <div class="form-group">
                    <label>Extent of Tumor</label>
                    <div class="checkbox-group">
                        <label class="checkbox-item">
                            <input type="checkbox" value="limited-kidney">Limited to kidney
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="not-invade-capsule">Does not invade renal capsule
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="invades-capsule">Invades renal capsule
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="extends-gerota">Extends beyond Gerota's fascia
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="extends-sinus">Tumor extends into the renal sinus soft tissue
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="involves-lymphovascular">Involves lympho-vascular spaces in the renal sinus
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="invades-renal-vein">Invades renal vein
                        </label>
                        <label class="checkbox-item">
                            <input type="checkbox" value="adjacent-organs">Adjacent organs
                        </label>
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Nephrogenic Rest</label>
                    <select class="nephrogenic-rest-select">
                        <option value="">Select</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                    <div class="nephrogenic-rest-details" style="display:none; margin-top:10px;">
                        <div class="checkbox-group">
                            <label class="checkbox-item">
                                <input type="checkbox" value="intralobar" class="nephrogenic-type">Intralobar
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" value="perilobar" class="nephrogenic-type">Perilobar
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" value="unclassified">Nephrogenic rest unclassified
                            </label>
                        </div>
                        <div class="perilobar-details" style="display:none; margin-top:10px;">
                            <label>Perilobar Type:</label>
                            <div class="checkbox-group">
                                <label class="checkbox-item">
                                    <input type="checkbox" value="diffuse-hyperplastic">Diffuse, hyperplastic
                                </label>
                                <label class="checkbox-item">
                                    <input type="checkbox" value="multifocal">Multifocal
                                </label>
                                <label class="checkbox-item">
                                    <input type="checkbox" value="focal">Focal
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            subtypeDiv.querySelector('.nephrogenic-rest-select').addEventListener('change', function() {
                this.nextElementSibling.style.display = this.value === 'present' ? 'block' : 'none';
            });
            subtypeDiv.querySelector('.nephrogenic-type[value="perilobar"]').addEventListener('change', function() {
                this.closest('.nephrogenic-rest-details').querySelector('.perilobar-details').style.display = this.checked ? 'block' : 'none';
            });
        }
    }
});

function loadDraftData(data) {
    if (!data) return;

    // Specimen Tab
    const specimenTypeSelect = document.getElementById('specimen-type');
    specimenTypeSelect.value = data.specimen.primarySpecimen.type;
    specimenTypeSelect.dispatchEvent(new Event('change'));
    
    setTimeout(() => {
        data.specimen.comprising.forEach(comp => {
            const checkbox = document.querySelector(`.comprising-checkbox[value="${comp}"]`);
            if(checkbox) checkbox.checked = true;
        });
        updateDimensionFields();

         setTimeout(() => {
            Object.entries(data.specimen.primarySpecimen.dimensions).forEach(([structureName, dims]) => {
                const dimDiv = document.querySelector(`#dimension-fields .dimension-input[data-structure-name="${structureName}"]`);
                if (dimDiv) {
                    Object.entries(dims).forEach(([dim, val]) => {
                        const input = dimDiv.querySelector(`input[data-dim="${dim}"]`);
                        if (input) input.value = val;
                    });
                }
            });
        }, 100);
    }, 100);
    document.getElementById('specimen-comments').value = data.specimen.comments;

    // Gross Findings Tab
    if(data.grossFindings.orientation) document.querySelector(`input[name="specimen-oriented"][value="${data.grossFindings.orientation}"]`).checked = true;
    const tumorIdentifiedSelect = document.getElementById('tumor-identified');
    tumorIdentifiedSelect.value = data.grossFindings.tumorIdentified;
    tumorIdentifiedSelect.dispatchEvent(new Event('change'));

    setTimeout(() => {
        if (data.grossFindings.tumorIdentified === 'identified') {
            const tumorCountSelect = document.getElementById('tumor-count');
            tumorCountSelect.value = data.grossFindings.tumorCount;

            if (data.grossFindings.tumorCount === 'multiple') {
                document.getElementById('tumor-number').value = data.grossFindings.numberOfTumors;
            } else if (data.grossFindings.tumorCount === 'single' && data.grossFindings.tumorFocality) {
               document.querySelector(`input[name="tumor-focality"][value="${data.grossFindings.tumorFocality}"]`).checked = true;
            }
             tumorCountSelect.dispatchEvent(new Event('change'));
        }
         setTimeout(() => {
             data.grossFindings.tumors.forEach((tumorData, index) => {
                const tumorDiv = document.querySelector(`#tumor-details-container .section[data-tumor-number="${index + 1}"]`);
                if(tumorDiv) {
                    if(tumorData.epicentre) {
                        const radio = tumorDiv.querySelector(`input[name="epicentre-${index + 1}"][value="${tumorData.epicentre}"]`);
                        if (radio) {
                            radio.checked = true;
                            radio.dispatchEvent(new Event('change'));
                        }
                    }
                    if(tumorData.lesionSite) tumorData.lesionSite.forEach(val => {
                        const cb = tumorDiv.querySelector(`[data-field="lesionSite"] input[value="${val}"]`);
                        if(cb) cb.checked = true;
                    });
                    if(tumorData.tumorSize) Object.entries(tumorData.tumorSize).forEach(([dim, val]) => {
                        const input = tumorDiv.querySelector(`[data-field="tumorSize"] input[data-dim="${dim}"]`);
                        if(input) input.value = val;
                    });
                    if(tumorData.grossAppearance) tumorData.grossAppearance.forEach(val => {
                        const cb = tumorDiv.querySelector(`[data-field="grossAppearance"] input[value="${val}"]`);
                        if(cb) cb.checked = true;
                    });
                    if(tumorData.lesionExtent) tumorData.lesionExtent.forEach(val => {
                        const cb = tumorDiv.querySelector(`[data-field="lesionExtent"] input[value="${val}"]`);
                        if(cb) cb.checked = true;
                    });
                    tumorDiv.querySelector('[data-field="necrosis"]').value = tumorData.necrosis;
                }
             });
         }, 200);
    }, 200);

    // Margins Tab
    document.getElementById('margins-not-assessable').checked = data.margins.notAssessable;
     setTimeout(() => {
        const tbody = document.querySelector('#margins-table tbody');
        const defaultMargins = new Set(Array.from(tbody.querySelectorAll('td:first-child')).map(td => td.textContent.trim()));
        
        data.margins.marginList.forEach(marginData => {
            if(!defaultMargins.has(marginData.name)){
                 addMarginRow(marginData.name, marginData);
            }
        });
        
        document.querySelectorAll('#margins-table tbody tr').forEach(row => {
            const marginName = row.cells[0].textContent.trim();
            const savedMargin = data.margins.marginList.find(m => m.name === marginName);
            if(savedMargin){
                row.cells[1].querySelector('select').value = savedMargin.involvement;
                row.cells[2].querySelector('input').value = savedMargin.distance;
                row.cells[3].querySelector('select').value = savedMargin.sampling;
                row.cells[4].querySelector('input').value = savedMargin.comments;
                row.cells[5].querySelector('input').value = savedMargin.section;
            }
        });
    }, 200);
    
    // Histology Tab
    document.getElementById('histology-tumor-identified').value = data.histology.tumorIdentified;
    document.getElementById('histology-morphology').value = data.histology.morphology;
    
    const pniSelect = document.getElementById('perineural-invasion');
    pniSelect.value = data.histology.otherFeatures.perineuralInvasion.status;
    pniSelect.dispatchEvent(new Event('change'));
    if(data.histology.otherFeatures.perineuralInvasion.locations) data.histology.otherFeatures.perineuralInvasion.locations.forEach(loc => {
        const cb = document.querySelector(`#perineural-location input[value="${loc}"]`);
        if(cb) cb.checked = true;
    });

    const viSelect = document.getElementById('vascular-invasion');
    viSelect.value = data.histology.otherFeatures.vascularInvasion.status;
    viSelect.dispatchEvent(new Event('change'));
     if(data.histology.otherFeatures.vascularInvasion.locations) data.histology.otherFeatures.vascularInvasion.locations.forEach(loc => {
        const cb = document.querySelector(`#vascular-location input[value="${loc}"]`);
        if(cb) cb.checked = true;
    });

    document.getElementById('lymphovascular-invasion').value = data.histology.otherFeatures.lymphovascularInvasion;
    document.getElementById('additional-histological-findings').value = data.histology.otherFeatures.additionalFindings;
    if(data.histology.otherFindings) data.histology.otherFindings.forEach(val => {
        const cb = document.querySelector(`#additional-pathologic-findings input[value="${val}"]`);
        if(cb) cb.checked = true;
    });

    //IHC Tab
    const ihcTbody = document.querySelector('#ihc-markers-table tbody');
    ihcTbody.innerHTML = '';
    if(data.immunohistochemistry) data.immunohistochemistry.forEach(markerData => {
        document.getElementById('add-ihc-marker').click();
        const newRow = ihcTbody.lastElementChild;
        newRow.cells[0].querySelector('input').value = markerData.marker;
        newRow.cells[1].querySelector('select').value = markerData.result;
        newRow.cells[2].querySelector('select').value = markerData.proportion_type;
        newRow.cells[2].querySelector('input').value = markerData.proportion_percent;
        newRow.cells[3].querySelector('select').value = markerData.intensity;
        newRow.cells[4].querySelector('select').value = markerData.location;
        newRow.cells[5].querySelector('input').value = markerData.comment;
    });

    //Impression Tab
    const impressionContainer = document.getElementById('impression-sites-container');
    impressionContainer.innerHTML = '';
    if(data.impression.sites) {
        data.impression.sites.forEach(() => {
            document.getElementById('add-impression-site').click();
        });
        Array.from(impressionContainer.children).forEach((siteDiv, index) => {
            const siteData = data.impression.sites[index];
            siteDiv.querySelector('input[placeholder="Enter site"]').value = siteData.site;
            siteDiv.querySelector('input[placeholder="Enter specimen type"]').value = siteData.specimenType;
            siteDiv.querySelector('textarea').value = siteData.diagnosis;
            siteDiv.querySelector('input[placeholder="Edition"]').value = siteData.ajcc;
            siteDiv.querySelector('input[placeholder="pT"]').value = siteData.pT;
            siteDiv.querySelector('input[placeholder="pN"]').value = siteData.pN;
            siteDiv.querySelector('input[placeholder="pM"]').value = siteData.pM;
            siteDiv.querySelector('select').value = siteData.resection;
        });
    }
    document.getElementById('impression-comments').value = data.impression.comments;
}

// Load saved draft on page load
window.addEventListener('DOMContentLoaded', function() {
    const savedDraftJSON = localStorage.getItem('kidneyAdrenalUreterDraft');
    if (savedDraftJSON) {
        try {
            const savedData = JSON.parse(savedDraftJSON);
            loadDraftData(savedData);
            alert('Previously saved draft has been loaded.');
        } catch(e) {
            console.error("Failed to parse or load draft:", e);
            localStorage.removeItem('kidneyAdrenalUreterDraft'); // Clear corrupted data
        }
    }
});

// Auto-save every 60 seconds
setInterval(function() {
    collectFormData();
    localStorage.setItem('kidneyAdrenalUreterDraft', JSON.stringify(reportData));
    const status = document.getElementById('report-status');
    if (status.textContent !== 'Validated') {
        status.textContent = 'Auto-Saved';
    }
    console.log('Draft auto-saved');
}, 60000);
