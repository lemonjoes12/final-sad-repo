class QRCodeDisplay {
    constructor() {
        this.projectData = null;
        this.currentImageIndex = 0;
        this.currentPage = 1;
        this.totalPages = 0;
        this.pdfDoc = null;
        this.imageFiles = [];
        
        this.init();
    }

    async init() {
        console.log("🔍 Initializing QR Code Display...");
        this.parseURLData();
        this.setupEventListeners();
        await this.loadProjectData();
    }

    parseURLData() {
        const urlParams = new URLSearchParams(window.location.search);
        const dataParam = urlParams.get('data');
        
        if (dataParam) {
            try {
                const decoded = decodeURIComponent(dataParam);
                this.projectData = JSON.parse(decoded);
                console.log("📊 Parsed project data:", this.projectData);
            } catch (error) {
                console.error("❌ Error parsing URL data:", error);
                this.projectData = this.getSampleData();
            }
        } else {
            console.warn("⚠️ No data parameter found, using sample data");
            this.projectData = this.getSampleData();
        }
    }

    getSampleData() {
        return {
            t: "Sample Capstone Project",
            p: "Dr. Maria Santos",
            y: 2024,
            a: "This is a sample project abstract demonstrating the capabilities of the system.",
            s: "PENDING",
            c: "applicationDevelopment",
            m: [
                { name: "Juan Dela Cruz", section: "BSCS-3A", email: "juan@example.com" },
                { name: "Maria Santos", section: "BSCS-3B", email: "maria@example.com" }
            ],
            id: "CAPSTONE-2024-001"
        };
    }

    async loadProjectData() {
        if (!this.projectData) return;
        
        // Set basic info
        document.getElementById('projectTitle').textContent = this.projectData.t || 'Not specified';
        document.getElementById('profName').textContent = this.projectData.p || 'Not specified';
        document.getElementById('academicYear').textContent = this.projectData.y || 'Not specified';
        document.getElementById('projectId').textContent = this.projectData.id || 'CAPSTONE-UNKNOWN';
        document.getElementById('submissionId').textContent = this.projectData.id || 'Not available';
        
        // Set abstract
        const abstract = this.projectData.a || 'No abstract provided';
        document.getElementById('projectAbstract').textContent = abstract;
        document.getElementById('abstractLength').textContent = `${abstract.length} characters`;
        
        // Set current date
        const now = new Date();
        document.getElementById('submissionDate').textContent = now.toLocaleDateString();
        document.getElementById('lastUpdated').textContent = now.toLocaleDateString();
        
        // Set status
        this.updateStatus(this.projectData.s || 'PENDING');
        
        // Set category
        this.updateCategory(this.projectData.c || 'applicationDevelopment');
        
        // Load team members
        this.loadTeamMembers(this.projectData.m || []);
        
        // Initialize other components
        this.setupImageModal();
    }

    updateStatus(status) {
        const statusText = this.getStatusText(status);
        const statusDescription = this.getStatusDescription(status);
        const statusClass = this.getStatusClass(status);
        
        // Update status badge in header
        const statusBadge = document.getElementById('projectStatusBadge');
        statusBadge.innerHTML = `<span class="status-${statusClass}">${statusText}</span>`;
        
        // Update status section
        document.getElementById('statusText').textContent = statusText;
        document.getElementById('statusDescription').textContent = statusDescription;
        
        const statusDot = document.querySelector('.status-dot');
        statusDot.className = `status-dot status-${statusClass}`;
    }

    getStatusText(status) {
        const statusMap = {
            'PENDING': 'Pending Review',
            'APPROVED': 'Approved',
            'REJECTED': 'Rejected',
            'COMPLETED': 'Completed',
            'IN_PROGRESS': 'In Progress',
            'REVISION': 'Needs Revision'
        };
        return statusMap[status] || status;
    }

    getStatusDescription(status) {
        const descriptions = {
            'PENDING': 'Project is awaiting review from the committee.',
            'APPROVED': 'Project has been approved by the committee.',
            'REJECTED': 'Project was not approved. Contact your professor for details.',
            'COMPLETED': 'Project has been successfully completed and graded.',
            'IN_PROGRESS': 'Project is currently being developed.',
            'REVISION': 'Project requires revisions based on committee feedback.'
        };
        return descriptions[status] || 'Status information not available.';
    }

    getStatusClass(status) {
        const classMap = {
            'PENDING': 'pending',
            'APPROVED': 'approved',
            'REJECTED': 'rejected',
            'COMPLETED': 'completed',
            'IN_PROGRESS': 'pending',
            'REVISION': 'pending'
        };
        return classMap[status] || 'pending';
    }

    updateCategory(category) {
        const categoryInfo = this.getCategoryInfo(category);
        
        // Update category badge in header
        const categoryBadge = document.getElementById('projectCategoryBadge');
        categoryBadge.innerHTML = `<i class="fas fa-tag"></i><span>${categoryInfo.displayName}</span>`;
        
        // Update category section
        const categoryType = document.getElementById('categoryType');
        categoryType.innerHTML = `<i class="fas ${categoryInfo.icon}"></i><span>${categoryInfo.displayName}</span>`;
        categoryType.setAttribute('data-category', category);
        
        document.getElementById('categoryDescription').textContent = categoryInfo.description;
    }

    getCategoryInfo(category) {
        const categories = {
            'applicationDevelopment': {
                displayName: 'Application Development',
                icon: 'fa-laptop-code',
                description: 'Software application development projects including desktop, mobile, and enterprise applications.'
            },
            'gameDevelopment': {
                displayName: 'Game Development',
                icon: 'fa-gamepad',
                description: 'Interactive game development projects including 2D/3D games and game engines.'
            },
            'internetOfThings': {
                displayName: 'Internet of Things',
                icon: 'fa-microchip',
                description: 'IoT projects involving connected devices, sensors, and embedded systems.'
            },
            'webApplication': {
                displayName: 'Web Application',
                icon: 'fa-globe',
                description: 'Web-based applications and services developed using modern web technologies.'
            }
        };
        
        return categories[category] || {
            displayName: 'General Capstone',
            icon: 'fa-graduation-cap',
            description: 'General capstone project category.'
        };
    }

    loadTeamMembers(members) {
        const tableBody = document.getElementById('teamMembersTable');
        
        if (!members || members.length === 0) {
            tableBody.innerHTML = `
                <tr class="no-members">
                    <td colspan="5">
                        <i class="fas fa-users"></i>
                        <p>No team members added</p>
                    </td>
                </tr>
            `;
            document.getElementById('teamCount').textContent = '0 team members';
            return;
        }
        
        let html = '';
        members.forEach((member, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${this.escapeHtml(member.name || 'Unknown')}</td>
                    <td>${this.escapeHtml(member.courseSection || 'N/A')}</td>
                    <td>${this.escapeHtml(member.email || 'N/A')}</td>
                    <td>${index === 0 ? 'Team Lead' : 'Member'}</td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
        document.getElementById('teamCount').textContent = `${members.length} team member${members.length !== 1 ? 's' : ''}`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    setupEventListeners() {
        // PDF controls
        const prevPageBtn = document.getElementById('prevPage');
        const nextPageBtn = document.getElementById('nextPage');
        const downloadPdfBtn = document.getElementById('downloadPdfBtn');
        
        if (prevPageBtn) prevPageBtn.addEventListener('click', () => this.changePage(-1));
        if (nextPageBtn) nextPageBtn.addEventListener('click', () => this.changePage(1));
        if (downloadPdfBtn) downloadPdfBtn.addEventListener('click', () => this.downloadPDF());
        
        // Image modal controls
        const closeModal = document.querySelector('.close-modal');
        const prevImageBtn = document.getElementById('prevImage');
        const nextImageBtn = document.getElementById('nextImage');
        
        if (closeModal) closeModal.addEventListener('click', () => this.closeImageModal());
        if (prevImageBtn) prevImageBtn.addEventListener('click', () => this.showImage(-1));
        if (nextImageBtn) nextImageBtn.addEventListener('click', () => this.showImage(1));
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('imageModal');
            if (e.target === modal) {
                this.closeImageModal();
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeImageModal();
            if (e.key === 'ArrowLeft') this.showImage(-1);
            if (e.key === 'ArrowRight') this.showImage(1);
        });
    }

    setupImageModal() {
        // This would normally load actual images from the project data
        // For now, we'll use placeholder images
        const gallery = document.getElementById('projectGallery');
        
        if (!gallery) return;
        
        // Clear existing content
        gallery.innerHTML = '';
        
        // Add sample images (in real implementation, these would come from projectData)
        for (let i = 1; i <= 3; i++) {
            const imgDiv = document.createElement('div');
            imgDiv.className = 'gallery-item';
            imgDiv.innerHTML = `
                <img src="https://via.placeholder.com/150x100/10b981/ffffff?text=Project+Image+${i}" 
                     alt="Project Image ${i}"
                     data-index="${i-1}"
                     onclick="qrDisplay.openImageModal(${i-1})">
            `;
            gallery.appendChild(imgDiv);
        }
        
        document.getElementById('pictureCount').textContent = '3 pictures';
    }

    openImageModal(index) {
        this.currentImageIndex = index;
        const modal = document.getElementById('imageModal');
        const modalImg = document.getElementById('modalImage');
        const caption = document.getElementById('modalCaption');
        
        modal.style.display = 'block';
        modalImg.src = `https://via.placeholder.com/800x600/10b981/ffffff?text=Project+Image+${index+1}`;
        caption.textContent = `Project Image ${index + 1}`;
        
        // Update navigation buttons
        document.getElementById('prevImage').style.display = index > 0 ? 'block' : 'none';
        document.getElementById('nextImage').style.display = index < 2 ? 'block' : 'none';
    }

    closeImageModal() {
        document.getElementById('imageModal').style.display = 'none';
    }

    showImage(direction) {
        const newIndex = this.currentImageIndex + direction;
        if (newIndex >= 0 && newIndex < 3) { // 3 is the number of sample images
            this.openImageModal(newIndex);
        }
    }

    // PDF handling methods (unchanged from your original code)
    async loadPDF(url) {
        try {
            const loadingTask = pdfjsLib.getDocument(url);
            this.pdfDoc = await loadingTask.promise;
            this.totalPages = this.pdfDoc.numPages;
            
            document.getElementById('totalPages').textContent = this.totalPages;
            document.getElementById('pdfPreviewContainer').style.display = 'block';
            
            await this.renderPage(this.currentPage);
        } catch (error) {
            console.error('Error loading PDF:', error);
        }
    }

    async renderPage(pageNum) {
        if (!this.pdfDoc) return;
        
        try {
            const page = await this.pdfDoc.getPage(pageNum);
            const canvas = document.getElementById('pdfCanvas');
            const context = canvas.getContext('2d');
            const viewport = page.getViewport({ scale: 1.5 });
            
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;
            
            this.currentPage = pageNum;
            document.getElementById('currentPage').textContent = pageNum;
            
            // Update button states
            document.getElementById('prevPage').disabled = pageNum <= 1;
            document.getElementById('nextPage').disabled = pageNum >= this.totalPages;
        } catch (error) {
            console.error('Error rendering page:', error);
        }
    }

    changePage(direction) {
        const newPage = this.currentPage + direction;
        if (newPage >= 1 && newPage <= this.totalPages) {
            this.renderPage(newPage);
        }
    }

    downloadPDF() {
        // In a real implementation, this would download the actual PDF
        alert('PDF download functionality would be implemented here.');
    }
}

// Initialize when page loads
let qrDisplay;
document.addEventListener('DOMContentLoaded', () => {
    qrDisplay = new QRCodeDisplay();
    window.qrDisplay = qrDisplay; // Make accessible globally for onclick handlers
});