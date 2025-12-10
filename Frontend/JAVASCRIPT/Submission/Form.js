// Frontend/JAVASCRIPT/Submission/applicationDevelopment.js

class CapstoneSubmissionForm {
    constructor() {
        this.memberCount = 0;
        this.selectedPictures = [];
        this.qrCodeInstance = null;
        this.lastSubmittedProjectData = null;
        this.originalSubmitBtnState = null;
        this.QR_LIB_CDN = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        this.focusTrapDeactivators = new WeakMap();
        this.currentCategory = null;
        
        // Variables to track if already initialized
        this.isInitialized = false;
        this.eventListenersAttached = false;
        
        this.init();
    }

    init() {
        if (this.isInitialized) {
            console.log("⚠️ Form already initialized");
            return;
        }
        
        console.log("🚀 Capstone Submission Form initializing...");
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
        } else {
            this.initializeComponents();
        }
        
        this.isInitialized = true;
    }

    initializeComponents() {
        try {
            this.initializeCategorySwitching();
            this.initializeMembersTable();
            this.setupEventListeners();
            this.initializeSubmitFunctionality();
            this.addRealTimeValidation();
            this.setupGlobalEventListeners();
            this.testQRCodeFunctionality();
            
            console.log("✅ All components initialized successfully");
        } catch (error) {
            console.error("❌ Error initializing components:", error);
        }
    }

    // ===== CATEGORY SWITCHING FUNCTIONALITY =====
    initializeCategorySwitching() {
        const categoryButtons = document.querySelectorAll('.category-btn');
        const selectedCategorySpan = document.getElementById('selectedCategory');
        const categoryInput = document.getElementById('projectCategory');
        
        if (!categoryButtons.length || !selectedCategorySpan || !categoryInput) {
            console.error("Category switching elements not found");
            return;
        }

        // Remove existing event listeners first
        categoryButtons.forEach(button => {
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);
        });

        // Get fresh reference
        const freshButtons = document.querySelectorAll('.category-btn');
        
        // Set default category
        this.setActiveCategory('applicationDevelopment', freshButtons, selectedCategorySpan, categoryInput);

        // Add event listeners to all category buttons
        freshButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const category = button.getAttribute('data-category');
                this.setActiveCategory(category, freshButtons, selectedCategorySpan, categoryInput);
            });
        });
    }

   setActiveCategory(category, buttons, displayElement, inputElement) {
    // Remove active class from all buttons
    buttons.forEach(btn => btn.classList.remove('active'));

    // Add active class to clicked button
    const activeBtn = Array.from(buttons).find(btn => btn.getAttribute('data-category') === category);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Update display text
    const categoryDisplayMap = {
        'applicationDevelopment': 'Application Development',
        'internetOfThings': 'Internet of Things',
        'gameDevelopment': 'Game Development',
        'webApplication': 'Web Application'
    };
    if (displayElement) {
        displayElement.textContent = categoryDisplayMap[category] || 'Select a category above';
    }

    // Map category to numeric ID for backend
    const categoryIdMap = {
        'applicationDevelopment': 1,
        'internetOfThings': 2,
        'gameDevelopment': 3,
        'webApplication': 4
    };
    if (inputElement) {
        inputElement.value = categoryIdMap[category] || "";
    }

    this.currentCategory = inputElement.value; // store numeric ID
    console.log(`✅ Category switched to ID: ${inputElement.value}`);
}


    
    // ===== MEMBER MANAGEMENT =====
    initializeMembersTable() {
        // Initialize members table body
        this.membersTableBody = document.getElementById("membersTableBody");
        
        if (!this.membersTableBody) {
            console.error("❌ Members table body not found");
            return;
        }
        
        // Clear any existing event listeners by removing and re-adding rows
        const existingRows = this.membersTableBody.querySelectorAll('.member-row');
        existingRows.forEach(row => {
            const removeBtn = row.querySelector('.remove-member-btn');
            if (removeBtn) {
                removeBtn.replaceWith(removeBtn.cloneNode(true));
            }
        });

        // If no members in table, show the "no members" message
        const noMembersRow = this.membersTableBody.querySelector('.no-members');
        if (noMembersRow && this.memberCount > 0) {
            noMembersRow.remove();
        }
        
        // Update member count display
        this.updateMemberCountDisplay();
        
        return this.membersTableBody;
    }

    // Add new method to update member count display
    updateMemberCountDisplay() {
        const memberCountElement = document.getElementById('memberCount');
        if (memberCountElement) {
            memberCountElement.textContent = `${this.memberCount} member${this.memberCount !== 1 ? 's' : ''}`;
        }
    }

    addTeamMember() {
        const fullNameInput = document.getElementById("groupFullName");
        const sectionInput = document.getElementById("groupSection");
        const emailInput = document.getElementById("groupEmail");

        if (!fullNameInput || !sectionInput || !emailInput) {
            console.error("Team member input fields not found");
            return;
        }

        const fullName = fullNameInput.value.trim();
        const section = sectionInput.value.trim();
        const email = emailInput.value.trim();

        if (!fullName || !section || !email) {
            this.showValidationError("Please fill in all fields");
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showValidationError("Please enter a valid email address");
            return;
        }

        // Initialize table body if not already done
        if (!this.membersTableBody) {
            this.initializeMembersTable();
        }

        // Remove "no members" row if it exists
        const noMembersRow = this.membersTableBody.querySelector('.no-members');
        if (noMembersRow) {
            noMembersRow.remove();
        }

        this.memberCount++;
        this.updateMemberCountDisplay();

        const row = document.createElement("tr");
        row.className = "member-row";
        row.innerHTML = `
            <td>${this.memberCount}</td>
            <td>${this.escapeHtml(fullName)}</td>
            <td>${this.escapeHtml(section)}</td>
            <td>${this.escapeHtml(email)}</td>
            <td>
                <button type="button" class="remove-member-btn image-btn" title="Remove member">
                    <img src="IMAGES/delete.png" alt="Delete">
                </button>
            </td>
        `;
        
        this.membersTableBody.appendChild(row);

        // Clear input fields
        fullNameInput.value = "";
        sectionInput.value = "";
        emailInput.value = "";

        // Add remove functionality with fresh event listener
        const removeBtn = row.querySelector(".remove-member-btn");
        if (removeBtn) {
            removeBtn.addEventListener("click", () => {
                row.remove();
                this.updateMemberNumbers();
            });
        }

        console.log(`✅ Added team member: ${fullName}`);
    }

    updateMemberNumbers() {
        const rows = document.querySelectorAll("#membersTableBody tr.member-row");
        rows.forEach((row, index) => {
            if (row.cells && row.cells[0]) {
                row.cells[0].textContent = index + 1;
            }
        });
        this.memberCount = rows.length;
        this.updateMemberCountDisplay();
        
        // Show "no members" message if all members are removed
        if (this.memberCount === 0 && this.membersTableBody) {
            this.membersTableBody.innerHTML = `
                <tr class="no-members">
                    <td colspan="5">
                        <i class="fas fa-users"></i>
                        <p>No members added yet</p>
                    </td>
                </tr>
            `;
        }
    }

    // ===== FILE UPLOAD FUNCTIONALITY =====
    setupFileUpload() {
        const uploadBtn = document.querySelector(".upload-btn");
        const uploadInput = document.getElementById("projPdfUpload");
        
        if (!uploadBtn || !uploadInput) {
            console.error("❌ PDF upload elements not found");
            return;
        }

        // Remove existing event listeners
        const newUploadBtn = uploadBtn.cloneNode(true);
        uploadBtn.parentNode.replaceChild(newUploadBtn, uploadBtn);
        
        const newUploadInput = uploadInput.cloneNode(true);
        uploadInput.parentNode.replaceChild(newUploadInput, uploadInput);

        // Get fresh references
        const freshUploadBtn = document.querySelector(".upload-btn");
        const freshUploadInput = document.getElementById("projPdfUpload");

        const pdfBtnText = freshUploadBtn.querySelector(".btn-text");
        const fileStatus = freshUploadBtn.querySelector(".file-status");

        freshUploadBtn.addEventListener("click", (e) => {
            e.preventDefault();
            console.log("📁 Opening file picker for PDF");
            freshUploadInput.click();
        });

        freshUploadInput.addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (file) {
                const fileSize = (file.size / (1024 * 1024)).toFixed(2);
                if (fileStatus) {
                    fileStatus.textContent = `${file.name} (${fileSize} MB)`;
                    fileStatus.style.color = "#ffffff";
                }
                if (pdfBtnText) pdfBtnText.textContent = "Change File";
                freshUploadBtn.classList.add("has-file");
                
                console.log(`✅ PDF file selected: ${file.name}`);
            } else {
                if (fileStatus) {
                    fileStatus.textContent = "No file chosen";
                    fileStatus.style.color = "rgba(255,255,255,0.8)";
                }
                if (pdfBtnText) pdfBtnText.textContent = "Choose PDF File";
                freshUploadBtn.classList.remove("has-file");
            }
        });
    }

    // ===== PICTURE UPLOAD FUNCTIONALITY =====
    setupPictureUpload() {
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        const pictureInput = document.getElementById("projPicsUpload");
        const picturesSection = document.querySelector('.pictures-section');
        
        if (!uploadPicturesBtn || !pictureInput || !picturesSection) {
            console.error("❌ Picture upload elements not found");
            return;
        }

        // Remove existing event listeners
        const newUploadPicturesBtn = uploadPicturesBtn.cloneNode(true);
        uploadPicturesBtn.parentNode.replaceChild(newUploadPicturesBtn, uploadPicturesBtn);
        
        const newPictureInput = pictureInput.cloneNode(true);
        pictureInput.parentNode.replaceChild(newPictureInput, pictureInput);

        // Get fresh references
        const freshUploadPicturesBtn = document.getElementById("triggerPicsUpload");
        const freshPictureInput = document.getElementById("projPicsUpload");

        // Minimum pictures requirement
        const minPictures = parseInt(picturesSection.getAttribute('data-min-pictures')) || 5;
        console.log(`📸 Minimum pictures required: ${minPictures}`);

        freshUploadPicturesBtn.addEventListener("click", (e) => {
            e.preventDefault();
            console.log("🖼️ Opening file picker for pictures");
            freshPictureInput.click();
        });

       freshPictureInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) {
        console.log("No files selected");
        return;
    }

    // Calculate remaining slots
    const maxPictures = 5;
    const remainingSlots = maxPictures - this.selectedPictures.length;

    if (remainingSlots <= 0) {
        alert(`You can only upload up to ${maxPictures} pictures.`);
        return;
    }

    // Validate file types
    const validFiles = files.filter(file => file.type.startsWith('image/'));

    if (validFiles.length !== files.length) {
        console.warn("Some files were not images and were skipped");
    }

    // Only add files that fit in remaining slots
    const filesToAdd = validFiles.slice(0, remainingSlots);
    if (filesToAdd.length < validFiles.length) {
        alert(`Only ${remainingSlots} more picture(s) allowed.`);
    }

    // Add valid files to selected pictures
    this.selectedPictures = this.selectedPictures.concat(filesToAdd);
    this.updatePictureUI(maxPictures);

    console.log(`✅ Added ${filesToAdd.length} valid picture(s), total: ${this.selectedPictures.length}`);
});

        // Initialize empty preview
        this.updatePictureUI(minPictures);
    }

    // Update picture UI
    updatePictureUI(minPictures = 5) {
        const picturesPreview = document.getElementById("picsPreview");
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        const pictureStatus = uploadPicturesBtn?.querySelector(".picture-status");
        const picturesBtnText = uploadPicturesBtn?.querySelector(".btn-text");

        // Clear existing preview and remove event listeners
        if (picturesPreview) {
            picturesPreview.innerHTML = "";
        }

        // Display each picture
        this.selectedPictures.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (evt) => {
                const pictureItem = document.createElement("div");
                pictureItem.className = "picture-item";

                const img = document.createElement("img");
                img.src = evt.target.result;
                img.alt = `Project picture ${index + 1}`;
                img.className = "preview-image";

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "remove-picture";
                removeBtn.setAttribute("data-index", String(index));
                removeBtn.innerHTML = "×";
                removeBtn.setAttribute("aria-label", `Remove picture ${index + 1}`);

                pictureItem.appendChild(img);
                pictureItem.appendChild(removeBtn);
                if (picturesPreview) picturesPreview.appendChild(pictureItem);

                // Add remove picture functionality
                removeBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const removeIndex = parseInt(e.currentTarget.getAttribute("data-index"));
                    if (!isNaN(removeIndex)) {
                        this.selectedPictures.splice(removeIndex, 1);
                        this.updatePictureUI(minPictures);
                        console.log(`🗑️ Removed picture at index ${removeIndex}`);
                    }
                });
            };
            reader.readAsDataURL(file);
        });

        // Update picture count and status
        const total = this.selectedPictures.length;
        
        if (pictureStatus) {
            pictureStatus.textContent = `${total} picture(s) selected`;
            
            // Update status based on minimum requirement
            if (total >= minPictures) {
                pictureStatus.classList.add('has-minimum');
                pictureStatus.classList.remove('below-minimum');
            } else {
                pictureStatus.classList.add('below-minimum');
                pictureStatus.classList.remove('has-minimum');
            }
        }
        
        if (picturesBtnText) {
            picturesBtnText.textContent = total > 0 ? "Add More Pictures" : "Choose Pictures";
        }

        // Update button color based on requirements
        this.updateButtonColor(minPictures);
        
        // Show/hide validation message
        this.updatePictureValidationMessage(minPictures);
    }

    updateButtonColor(minPictures = 5) {
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        if (!uploadPicturesBtn) return;
        
        const total = this.selectedPictures.length;
        
        uploadPicturesBtn.classList.remove('requirements-met', 'requirements-not-met');
        
        if (total >= minPictures) {
            uploadPicturesBtn.classList.add('requirements-met');
        } else if (total > 0) {
            uploadPicturesBtn.classList.add('requirements-not-met');
        }
    }

    // Add validation message for pictures
    updatePictureValidationMessage(minPictures = 5) {
        const total = this.selectedPictures.length;
        const validationMessage = document.getElementById("msgPictureValidation");
        
        if (!validationMessage) return;
        
        // Clear previous message
        validationMessage.innerHTML = "";
        validationMessage.classList.remove("error", "success");
        validationMessage.style.display = "none";
        
        if (total === 0) {
            // Don't show message if no pictures selected
            return;
        }
    }

    // ===== FORM SUBMISSION FUNCTIONALITY =====
    initializeSubmitFunctionality() {
        const submitProjectBtn = document.getElementById("btnSubmitProject");
        
        if (!submitProjectBtn) {
            console.error("❌ Submit button not found");
            return;
        }
        
        // Remove existing event listener
        const newSubmitBtn = submitProjectBtn.cloneNode(true);
        submitProjectBtn.parentNode.replaceChild(newSubmitBtn, submitProjectBtn);
        
        // Get fresh reference
        const freshSubmitBtn = document.getElementById("btnSubmitProject");
        
        this.originalSubmitBtnState = {
            html: freshSubmitBtn.innerHTML,
            disabled: freshSubmitBtn.disabled
        };
        
        freshSubmitBtn.addEventListener("click", (e) => {
            e.preventDefault();
            console.log("📤 Submit button clicked");
            this.openSubmitPopup();
        });

        this.setupPopupButtons();
        this.setupPopupCloseButtons();
    }

    setupPopupButtons() {
        // Submit popup buttons - DIRECT QR GENERATION
        const confirmSubmitBtn = document.querySelector(".confirm-submit");
        const cancelSubmitBtn = document.querySelector(".cancel-submit");

        if (confirmSubmitBtn) {
            // Remove existing event listener
            const newConfirmBtn = confirmSubmitBtn.cloneNode(true);
            confirmSubmitBtn.parentNode.replaceChild(newConfirmBtn, confirmSubmitBtn);
            
            // Get fresh reference
            const freshConfirmBtn = document.querySelector(".confirm-submit");
            
            freshConfirmBtn.addEventListener("click", async () => {
                await this.performSubmitAndGenerateQR();
            });
        }

        if (cancelSubmitBtn) {
            // Remove existing event listener
            const newCancelBtn = cancelSubmitBtn.cloneNode(true);
            cancelSubmitBtn.parentNode.replaceChild(newCancelBtn, cancelSubmitBtn);
            
            // Get fresh reference
            const freshCancelBtn = document.querySelector(".cancel-submit");
            
            freshCancelBtn.addEventListener("click", () => this.closeSubmitPopup());
        }

        // QR popup buttons
        const skipQrBtn = document.getElementById("btnSkipQr");
        const downloadQrBtn = document.getElementById("btnDownloadQr");

        if (skipQrBtn) {
            // Remove existing event listener
            const newSkipBtn = skipQrBtn.cloneNode(true);
            skipQrBtn.parentNode.replaceChild(newSkipBtn, skipQrBtn);
            
            // Get fresh reference
            const freshSkipBtn = document.getElementById("btnSkipQr");
            
            freshSkipBtn.addEventListener("click", () => {
                this.closeQRPopup();
                this.lastSubmittedProjectData = null;
                this.clearAllTextFields();
                this.resetSubmitButton();
            });
        }

        if (downloadQrBtn) {
            // Remove existing event listener
            const newDownloadBtn = downloadQrBtn.cloneNode(true);
            downloadQrBtn.parentNode.replaceChild(newDownloadBtn, downloadQrBtn);
            
            // Get fresh reference
            const freshDownloadBtn = document.getElementById("btnDownloadQr");
            
            freshDownloadBtn.addEventListener("click", () => this.downloadQRCode());
        }

        // Validation popup close button
        const closeErrorBtn = document.querySelector(".close-error-btn");
        if (closeErrorBtn) {
            // Remove existing event listener
            const newCloseBtn = closeErrorBtn.cloneNode(true);
            closeErrorBtn.parentNode.replaceChild(newCloseBtn, closeErrorBtn);
            
            // Get fresh reference
            const freshCloseBtn = document.querySelector(".close-error-btn");
            
            freshCloseBtn.addEventListener("click", () => this.closeValidationPopup());
        }
    }

    setupPopupCloseButtons() {
        // Close buttons for popups
        const closeButtons = document.querySelectorAll('.close-popup');
        closeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const popup = button.closest('.popup');
                if (popup) {
                    popup.classList.remove('show');
                }
            });
        });
    }

    // ===== NEW METHOD FOR DIRECT QR GENERATION =====
    async performSubmitAndGenerateQR() {
        console.log("🔄 Starting direct QR generation process...");
        
        // Close the submit confirmation popup
        this.closeSubmitPopup();
        
        // Simulate form submission (replace with actual API call if needed)
        const response = await this.simulateFormSubmission();
        
        if(response) {
            console.log("✅ Form submitted successfully", response);

            this.updateSubmitButtonToSuccess();

            const  QrBase64 = response.qrCodeBase64;

            this.openQRPopup(QrBase64);

            console.log("✅ QR code displayed directly after submission");
             } else {
        this.showValidationError("Form submission failed. Please try again.");
    }
    }
async simulateFormSubmission() {

    const filesInput = document.getElementById("projPdfUpload");
    const picturesInput = document.getElementById("projPicsUpload");

    const pictures = Array.from(picturesInput?.files || []);
    const files = Array.from(filesInput?.files || []);

    const projectData = this.generateProjectData(); // JSON data

    // ❗ FIX: Validate category & year so they don't become NaN → scientific notation
    if (isNaN(projectData.categoryId)) {
        console.error("❌ Invalid categoryId (NaN) — fix your dropdown value.");
        alert("Please select a valid category.");
        return false;
    }

    if (isNaN(projectData.year)) {
        console.error("❌ Invalid year (NaN).");
        alert("Year must be a valid number.");
        return false;
    }

    const formData = new FormData();

    // ✔ Correct way to send JSON inside multipart
    formData.append(
        "capstoneRequest",
        new Blob([JSON.stringify(projectData)], { type: "application/json" })
    );

    // ✔ Pictures
    pictures.forEach(pic => formData.append("pictures", pic));

    // ✔ Files (PDF, docx, etc.)
    files.forEach(file => formData.append("files", file));

    try {
        const response = await axios.post(
            "https://backend-repo-production-c13c.up.railway.app/api/capstone/submitCapstone",
            formData,
            {
                withCredentials: true, 
                headers: { "Content-Type": "multipart/form-data" }
            }
        );

        console.log("✅ API Success:", response.data);
        return response.data;

    } catch (error) {
        console.error("❌ API Error:", error);
        return false;
    }
}


    updateSubmitButtonToSuccess() {
        const submitProjectBtn = document.getElementById("btnSubmitProject");
        if (submitProjectBtn) {
            submitProjectBtn.innerHTML = `
                <i class="fas fa-check-circle"></i>
                <span>Submitted Successfully!</span>
            `;
            submitProjectBtn.disabled = true;
            
            // Re-enable after 5 seconds for demo purposes
            setTimeout(() => {
                this.resetSubmitButton();
            }, 5000);
        }
    }

    // ===== EVENT LISTENERS SETUP =====
    setupEventListeners() {
        if (this.eventListenersAttached) {
            console.log("⚠️ Event listeners already attached");
            return;
        }
        
        console.log("🔗 Setting up event listeners...");
        
        // Add member button
        const addMemberBtn = document.getElementById("btnAddGroupMember");
        if (addMemberBtn) {
            // Remove existing event listener
            const newAddMemberBtn = addMemberBtn.cloneNode(true);
            addMemberBtn.parentNode.replaceChild(newAddMemberBtn, addMemberBtn);
            
            // Get fresh reference
            const freshAddMemberBtn = document.getElementById("btnAddGroupMember");
            
            freshAddMemberBtn.addEventListener("click", (e) => {
                e.preventDefault();
                this.addTeamMember();
            });
            console.log("✅ Add member button listener added");
        } else {
            console.error("❌ Add member button not found");
        }

        // File uploads
        this.setupFileUpload();
        this.setupPictureUpload();
        
        this.eventListenersAttached = true;
        console.log("✅ All event listeners setup complete");
    }

    // ===== VALIDATION FUNCTIONS =====
    addRealTimeValidation() {
        const requiredFields = ["projProfessor", "projTitle", "projYear", "projAbstract", "projectStatus"];
        
        requiredFields.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            
            // Remove existing event listeners
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);
            
            // Get fresh reference
            const freshEl = document.getElementById(id);
            
            freshEl.addEventListener("input", () => this.validateField(freshEl));
            freshEl.addEventListener("blur", () => this.validateField(freshEl));
        });
        
        // Abstract counter
        this.initAbstractCounter();
    }

    initAbstractCounter() {
        const abstractField = document.getElementById("projAbstract");
        if (!abstractField) return;
        
        // Remove existing event listener
        const newAbstractField = abstractField.cloneNode(true);
        abstractField.parentNode.replaceChild(newAbstractField, abstractField);
        
        // Get fresh reference
        const freshAbstractField = document.getElementById("projAbstract");
        
        this.validateAbstractLength(freshAbstractField);
        freshAbstractField.addEventListener("input", () => {
            this.validateAbstractLength(freshAbstractField);
        });
    }

    validateField(field) {
        if (!field) return true;
        const value = field.value.trim();
        const fieldName = field.getAttribute("data-field-name") || field.id;

        field.classList.remove("error-field");
        const existingError = field.parentNode?.querySelector(".field-error");
        if (existingError) existingError.remove();

        if (!value) {
            field.classList.add("error-field");
            const errorElement = document.createElement("div");
            errorElement.className = "field-error";
            errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${this.getFieldDisplayName(fieldName)} is required`;
            field.parentNode?.appendChild(errorElement);
            return false;
        }
        return true;
    }

    validateTeamMembers() {
        const teamMembers = document.querySelectorAll("#membersTableBody tr");
        const teamMembersSection = document.querySelector(".group-members-columns");
        if (!teamMembersSection) return teamMembers.length > 0;
        
        const existingError = teamMembersSection.querySelector(".team-members-error");
        if (existingError) existingError.remove();
        
        if (teamMembers.length === 0) {
            const errorElement = document.createElement("div");
            errorElement.className = "team-members-error";
            errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> Please add at least one team member`;
            teamMembersSection.appendChild(errorElement);
            return false;
        }
        return true;
    }

    validateAbstractLength(field) {
        if (!field) return true;
        const maxLength = 500;
        let currentLength = field.value.length;
        
        if (currentLength > maxLength) {
            field.value = field.value.substring(0, maxLength);
            currentLength = maxLength;
        }
        
        // Update character counter if it exists
        const counter = field.parentNode?.querySelector('.char-counter');
        if (counter) {
            counter.textContent = `${currentLength}/${maxLength}`;
        }
        
        return true;
    }

    // ===== POPUP MANAGEMENT =====
    openSubmitPopup() {
        const submitPopup = document.getElementById("popSubmitConfirm");
        if (!submitPopup) {
            console.error("❌ Submit popup not found");
            return;
        }
        
        const validationResult = this.validateFormBeforeSubmit();
        if (!validationResult.isValid) {
            this.showValidationError(validationResult.message);
            this.highlightInvalidFields(validationResult.invalidFields);
            return;
        }
        
        submitPopup.classList.add("show");
        submitPopup.setAttribute("aria-hidden", "false");
        this.enableFocusTrapFor(submitPopup);
        
        console.log("📋 Submit popup opened");
    }

    closeSubmitPopup() {
        const submitPopup = document.getElementById("popSubmitConfirm");
        if (!submitPopup) return;
        submitPopup.classList.remove("show");
        submitPopup.setAttribute("aria-hidden", "true");
        this.deactivateFocusTrapFor(submitPopup);
        console.log("📋 Submit popup closed");
    }

   openQRPopup(qrBase64) {
    const qrBox = document.getElementById("qrCodeBox");
    if (!qrBox) return;

    // Clear previous QR if any
    qrBox.innerHTML = "";

    // Create <img> and set src as data URI
    const img = document.createElement("img");
    img.src = qrBase64.startsWith("data:image") ? qrBase64 : `data:image/png;base64,${qrBase64}`;
    img.alt = "QR Code";
    img.style.width = "400px"; // adjust as needed
    img.style.height = "400px";

    qrBox.appendChild(img);

    // Show the popup
    const qrPopup = document.getElementById("popQrCode");
    qrPopup.classList.add("show");
    qrPopup.setAttribute("aria-hidden", "false");
}



    closeQRPopup() {
        const qrPopup = document.getElementById("popQrCode");
        if (!qrPopup) return;
        qrPopup.classList.remove("show");
        qrPopup.setAttribute("aria-hidden", "true");
        
        const display = document.getElementById("qrCodeBox");
        if (display) display.innerHTML = "";
        this.qrCodeInstance = null;
        this.deactivateFocusTrapFor(qrPopup);
        
        console.log("🔷 QR popup closed");
    }

    closeValidationPopup() {
        const validationPopup = document.getElementById("popValidation");
        if (!validationPopup) return;
        validationPopup.classList.remove("show");
        validationPopup.setAttribute("aria-hidden", "true");
        this.deactivateFocusTrapFor(validationPopup);
        console.log("❌ Validation popup closed");
    }

    // ===== FORM VALIDATION =====
    validateFormBeforeSubmit() {
        const professor = document.getElementById("projProfessor")?.value.trim() || "";
        const title = document.getElementById("projTitle")?.value.trim() || "";
        const year = document.getElementById("projYear")?.value.trim() || "";
        const abstract = document.getElementById("projAbstract")?.value.trim() || "";
        const status = document.getElementById("projectStatus")?.value || "";
        const category = this.currentCategory || "";
        const teamMembers = document.querySelectorAll("#membersTableBody tr");
        const picturesSection = document.querySelector('.pictures-section');
        const minPictures = picturesSection ? parseInt(picturesSection.getAttribute('data-min-pictures')) || 5 : 5;
        const pictureCount = this.selectedPictures.length;
        
        const invalidFields = [];
        
        if (!professor) invalidFields.push({ field: "projProfessor", message: "Professor is required" });
        if (!title) invalidFields.push({ field: "projTitle", message: "Project Title is required" });
        if (!year) invalidFields.push({ field: "projYear", message: "Academic Year is required" });
        if (!abstract) invalidFields.push({ field: "projAbstract", message: "Abstract is required" });
        if (!status) invalidFields.push({ field: "projectStatus", message: "Project Status is required" });
        if (!category) invalidFields.push({ field: "category", message: "Please select a project category" });
        if (abstract && abstract.length > 500) invalidFields.push({ field: "projAbstract", message: "Abstract must be 500 characters or less" });
        if (teamMembers.length === 0) invalidFields.push({ field: "team-members", message: "At least one team member is required" });
        if (pictureCount < minPictures) invalidFields.push({ field: "pictures", message: `Minimum ${minPictures} project pictures are required` });
        
        return {
            isValid: invalidFields.length === 0,
            message: invalidFields.length ? `Please fix the following issues:\n• ${invalidFields.map(f => f.message).join("\n• ")}` : "",
            invalidFields
        };
    }

    highlightInvalidFields(invalidFields) {
        document.querySelectorAll(".error-field").forEach(f => f.classList.remove("error-field"));
        document.querySelectorAll(".field-error, .length-error, .team-members-error").forEach(e => e.remove());
        
        invalidFields.forEach((invalid) => {
            switch (invalid.field) {
                case "projProfessor":
                case "projTitle":
                case "projYear":
                case "projAbstract":
                case "projectStatus": {
                    const fld = document.getElementById(invalid.field);
                    if (fld) {
                        fld.classList.add("error-field");
                        this.validateField(fld);
                    }
                    break;
                }
                case "team-members":
                    this.validateTeamMembers();
                    break;
                case "pictures":
                    this.updatePictureValidationMessage();
                    break;
            }
        });
    }

    // ===== QR CODE FUNCTIONALITY =====
    async testQRCodeFunctionality() {
        try {
            await this.ensureQRCodeLibLoaded();
            const testDiv = document.createElement("div");
            try {
                new window.QRCode(testDiv, { text: "test", width: 64, height: 64 });
                console.log("✅ QR Code functionality test passed");
                return true;
            } catch (err) {
                console.error("❌ QR Code creation failed:", err);
                return false;
            }
        } catch (err) {
            console.warn("QRCode lib not available:", err);
            return false;
        }
    }

    async ensureQRCodeLibLoaded() {
        return new Promise((resolve, reject) => {
            if (typeof window.QRCode !== "undefined") return resolve(window.QRCode);

            const existing = Array.from(document.scripts).find(s => s.src && s.src.includes("qrcode.min.js"));
            if (existing) {
                existing.addEventListener("load", () => resolve(window.QRCode));
                existing.addEventListener("error", () => reject(new Error("Failed to load QRCode library")));
                return;
            }

            const script = document.createElement("script");
            script.src = this.QR_LIB_CDN;
            script.async = true;
            script.onload = () => {
                if (typeof window.QRCode !== "undefined") resolve(window.QRCode);
                else reject(new Error("QRCode library loaded but global QRCode not present"));
            };
            script.onerror = () => reject(new Error("Failed to load QRCode library"));
            document.head.appendChild(script);
        });
    }

    async generateQRCode(projectData = null) {
        const qrCodeDisplay = document.getElementById("qrCodeBox");
        if (!qrCodeDisplay) {
            console.error("❌ QR display element not found");
            return;
        }

        try {
            await this.ensureQRCodeLibLoaded();
        } catch (err) {
            this.showValidationError("Unable to load QR generator. Please check your connection.");
            console.error("❌ QR library load failed:", err);
            return;
        }

        qrCodeDisplay.innerHTML = '<div class="qr-loading">Generating QR Code...</div>';
        
        try {
            const projectDataToUse = projectData || this.generateProjectData();
            const qrUrl = this.generateAccessibleURL(projectDataToUse);

            qrCodeDisplay.innerHTML = "";
            this.qrCodeInstance = new window.QRCode(qrCodeDisplay, {
                text: qrUrl,
                width: 350,
                height: 350,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: window.QRCode.CorrectLevel?.Q ?? 3,
                margin: 8
            });

            this.openQRPopup();
            console.log("🔷 QR Code generated successfully");
        } catch (err) {
            qrCodeDisplay.innerHTML = '<div class="qr-error">Error generating QR Code.</div>';
            console.error("❌ QR generation error:", err);
        }
    }

    async downloadQRCode() {
        const container = document.getElementById("qrCodeBox");
        if (!container) {
            alert("Generate the QR Code first!");
            return;
        }

        const canvas = container.querySelector("canvas");
        const img = container.querySelector("img");

        if (canvas) {
            const link = document.createElement("a");
            link.download = "capstone-project-qr.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
            console.log("📥 QR Code downloaded");
            return;
        }

        if (img) {
            const link = document.createElement("a");
            link.download = "capstone-project-qr.png";
            link.href = img.src;
            link.click();
            console.log("📥 QR Code downloaded");
            return;
        }

        alert("No QR Code available to download.");
    }

    // ===== HELPER METHODS =====
    escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    getFieldDisplayName(fieldId) {
        const map = {
            projProfessor: "Professor",
            projTitle: "Project Title",
            projYear: "Academic Year",
            projAbstract: "Abstract",
            projectStatus: "Project Status"
        };
        return map[fieldId] || fieldId;
    }

    showValidationError(message) {
        const validationPopup = document.getElementById("popValidation");
        if (validationPopup && validationPopup.querySelector("#validationMessage")) {
            validationPopup.querySelector("#validationMessage").textContent = message;
            validationPopup.classList.add("show");
            validationPopup.setAttribute("aria-hidden", "false");
        } else {
            alert(message);
        }
    }

    resetSubmitButton() {
        const submitProjectBtn = document.getElementById("btnSubmitProject");
        if (submitProjectBtn && this.originalSubmitBtnState) {
            submitProjectBtn.innerHTML = this.originalSubmitBtnState.html;
            submitProjectBtn.disabled = this.originalSubmitBtnState.disabled;
        }
    }

    clearAllTextFields() {
        // Clear form fields
        const capstoneForm = document.getElementById("capstoneForm");
        if (capstoneForm) capstoneForm.reset();
        
        // Clear specific fields
        ["projProfessor","projTitle","projYear","projAbstract","groupFullName","groupSection","groupEmail"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = "";
        });
        
        // Clear members table
        if (this.membersTableBody) this.membersTableBody.innerHTML = `
            <tr class="no-members">
                <td colspan="5">
                    <i class="fas fa-users"></i>
                    <p>No members added yet</p>
                </td>
            </tr>
        `;
        this.memberCount = 0;
        this.updateMemberCountDisplay();
        
        // Reset file upload
        const fileStatus = document.querySelector(".file-status");
        const pdfBtnText = document.querySelector(".upload-btn .btn-text");
        const uploadBtn = document.querySelector(".upload-btn");
        const uploadInput = document.getElementById("projPdfUpload");
        
        if (fileStatus) fileStatus.textContent = "No file chosen";
        if (pdfBtnText) pdfBtnText.textContent = "Choose PDF File";
        if (uploadBtn) uploadBtn.classList.remove("has-file");
        if (uploadInput) uploadInput.value = "";
        
        // Reset pictures
        this.selectedPictures = [];
        const picturesPreview = document.getElementById("picsPreview");
        const pictureInput = document.getElementById("projPicsUpload");
        
        if (picturesPreview) picturesPreview.innerHTML = "";
        if (pictureInput) pictureInput.value = "";
        
        // Update picture UI
        const pictureStatusEls = document.querySelectorAll(".picture-status");
        pictureStatusEls.forEach(el => {
            el.textContent = "No pictures chosen";
            el.classList.remove('has-minimum', 'below-minimum');
        });
        
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        if (uploadPicturesBtn) {
            const picturesBtnTextEl = uploadPicturesBtn.querySelector(".btn-text");
            if (picturesBtnTextEl) picturesBtnTextEl.textContent = "Choose Pictures";
            uploadPicturesBtn.classList.remove("requirements-met", "requirements-not-met");
            
            // Get min pictures requirement
            const picturesSection = document.querySelector('.pictures-section');
            const minPictures = picturesSection ? parseInt(picturesSection.getAttribute('data-min-pictures')) || 5 : 5;
            this.updatePictureUI(minPictures);
        }
        
        // Reset category
        const categoryButtons = document.querySelectorAll('.category-btn');
        const selectedCategorySpan = document.getElementById('selectedCategory');
        const categoryInput = document.getElementById('projectCategory');
        this.setActiveCategory('applicationDevelopment', categoryButtons, selectedCategorySpan, categoryInput);
        
        // Reset errors
        document.querySelectorAll(".error-field").forEach(f => f.classList.remove("error-field"));
        document.querySelectorAll(".field-error, .length-error, .char-counter, .team-members-error").forEach(e => e.remove());
        
        console.log("🧹 Form cleared successfully");
    }

   generateProjectData() {
    const title = document.getElementById("projTitle")?.value || "Untitled";
    const professor = document.getElementById("projProfessor")?.value || "Unknown";
    const year = Number(document.getElementById("projYear")?.value) || new Date().getFullYear();
    const abstract = document.getElementById("projAbstract")?.value || "No abstract";
    const status = document.getElementById("projectStatus")?.value || "PENDING";

    // Assume you have a select input for category with value = category ID (integer)
    const categorySelect = document.getElementById("projectCategory"); 
    const categoryId = categorySelect ? parseInt(categorySelect.value) : 1; // default ID if not set

    const students = [];
    const rows = document.querySelectorAll("#membersTableBody tr");
    rows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells.length >= 4) {
            students.push({
                name: cells[1].textContent.trim(),
                courseSection: cells[2].textContent.trim(),
                email: cells[3].textContent.trim()
            });
        }
    });

    return {
        title,
        year,
        abstractDescription: abstract,
        professor,
        capstoneStatus: status,
        categoryId, // send integer ID
        students
    };
}

    generateAccessibleURL(projectData) {
        const ip = "192.168.100.58";
        const port = "5501";
        const compressed = {
            t: projectData.title?.slice(0, 100),
            p: projectData.professor?.slice(0, 50),
            y: projectData.year,
            a: projectData.abstractDescription?.slice(0, 300),
            s: projectData.capstoneStatus,
            c: projectData.category,
            m: projectData.students,
            id: projectData.id
        };
        const encoded = encodeURIComponent(JSON.stringify(compressed));
        return `http://${ip}:${port}/HTML/DisplayQrCode.html?data=${encoded}`;
    }

    // ===== FOCUS TRAP MANAGEMENT =====
    isVisible(el) {
        if (!el) return false;
        return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    }

    activateFocusTrap(modal) {
        if (!modal) return () => {};
        
        const focusableSelector = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';
        
        modal.setAttribute("tabindex", "-1");
        modal.focus();

        const getFocusable = () => {
            return Array.from(modal.querySelectorAll(focusableSelector)).filter(this.isVisible);
        };

        const keyHandler = (e) => {
            if (e.key === "Tab") {
                const focusable = getFocusable();
                if (!focusable.length) {
                    e.preventDefault();
                    return;
                }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                
                if (e.shiftKey) {
                    if (document.activeElement === first || document.activeElement === modal) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last || document.activeElement === modal) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        };

        modal.addEventListener("keydown", keyHandler);
        
        return () => {
            modal.removeEventListener("keydown", keyHandler);
            modal.removeAttribute("tabindex");
        };
    }

    enableFocusTrapFor(modal) {
        if (!modal) return;
        const existing = this.focusTrapDeactivators.get(modal);
        if (existing) existing();
        const deact = this.activateFocusTrap(modal);
        this.focusTrapDeactivators.set(modal, deact);
    }

    deactivateFocusTrapFor(modal) {
        if (!modal) return;
        const deact = this.focusTrapDeactivators.get(modal);
        if (typeof deact === "function") {
            deact();
            this.focusTrapDeactivators.delete(modal);
        }
    }

    // ===== GLOBAL EVENT LISTENERS =====
    setupGlobalEventListeners() {
        // Remove existing escape key listener
        document.removeEventListener("keydown", this.handleEscapeKey);
        
        this.handleEscapeKey = (e) => {
            if (e.key === "Escape") {
                this.closeSubmitPopup();
                this.closeQRPopup();
                this.closeValidationPopup();
            }
        };
        
        document.addEventListener("keydown", this.handleEscapeKey);
    }
}

// Initialize the form when script loads
document.addEventListener('DOMContentLoaded', function() {
    // Prevent multiple initializations
    if (window.capstoneFormInstance) {
        console.log("⚠️ Form already initialized globally");
        return;
    }
    
    if (document.querySelector('.form-container')) {
        window.capstoneFormInstance = new CapstoneSubmissionForm();
        console.log("🎯 Capstone Submission Form initialized successfully!");
    }
});

// For dynamic loading
if (typeof window.initializeCapstoneForm === 'undefined') {
    window.initializeCapstoneForm = function() {
        if (window.capstoneFormInstance) {
            return window.capstoneFormInstance;
        }
        return new CapstoneSubmissionForm();
    };
}