function showPage(pageId) {
    console.log("Navigating to:", pageId);

    // hide all demo sections robustly
    document.querySelectorAll('.demo-container').forEach(c => {
        c.classList.add('d-none');
        c.hidden = true;
        c.style.display = 'none';
        c.style.visibility = 'hidden';
        c.style.opacity = '0';
    });

    // always explicitly hide these panels unless they are the target
    ['create-listing', 'listing-detail'].forEach(id => {
        const el = document.getElementById(id);
        if (el && pageId !== id) {
            el.classList.add('d-none');
            el.hidden = true;
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
        }
    });

    const target = document.getElementById(pageId);
    if (target) {
        // show the requested page
        target.classList.remove('d-none');
        target.hidden = false;
        target.style.display = 'block';
        target.style.visibility = 'visible';
        target.style.opacity = '1';
        console.log("Showing page:", pageId);
    } else {
        console.error("Could not find page:", pageId);
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === pageId ||
            (link.getAttribute('onclick') && link.getAttribute('onclick').includes(`showPage('${pageId}')`))) {
            link.classList.add('active');
        }
    });

    window.scrollTo(0, 0);
}
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            
            if (this.getAttribute('data-page')) {
                e.preventDefault();
                const pageId = this.getAttribute('data-page');
                showPage(pageId);
            }
        });
    });

    
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        // skip forms that have dedicated handlers or are the marketplace filter
        if (form.id === 'createListingForm' || form.id === 'collaboratorRequestForm' || form.closest('#marketplace')) return;

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
           
            let isValid = true;
            const requiredFields = form.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('is-invalid');
                } else {
                    field.classList.remove('is-invalid');
                }
            });
            
            if (isValid) {
                const submitBtn = form.querySelector('button[type="submit"]');
                if (!submitBtn) return;
                const originalText = submitBtn.innerHTML;
                
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
                
                setTimeout(() => {
                    submitBtn.innerHTML = '<i class="bi bi-check-circle"></i> Success!';
                    form.reset();
                    
                    setTimeout(() => {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalText;
                    }, 2000);
                }, 1500);
            }
        });
    });

    const freeItemCheckbox = document.getElementById('freeItem') || document.getElementById('freeItemsOnly');
    if (freeItemCheckbox) {
        freeItemCheckbox.addEventListener('change', function() {
            const priceInput = document.querySelector('input[name="price"]');
            if (priceInput) {
                if (this.checked) {
                    priceInput.value = '0';
                    priceInput.disabled = true;
                } else {
                    priceInput.value = '';
                    priceInput.disabled = false;
                }
            }
        });
    }
    
    const filterForm = document.querySelector('#marketplace form');
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
 
            const submitBtn = filterForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Filtering...';
            
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }, 1000);
        });
    }
    showPage('home');
    loadProjects();
});

// ====== CONFIG ======
const apiUrl = 'http://localhost:5000/api';

// escape HTML to avoid XSS when inserting user content
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ====== LOAD PROJECTS AND RENDER ======
async function loadProjects() {
  // adapt this selector to the container in your WebPro.html marketplace
  const container = document.querySelector('#marketplace .row.row-cols-1.row-cols-md-2.row-cols-lg-3.g-4');
  if (!container) return;
  container.innerHTML = '<div class="col">Loading projects...</div>';

  try {
    const res = await fetch(`${apiUrl}/projects`);
    if (!res.ok) throw new Error('Failed to fetch projects: ' + res.status);
    const projects = await res.json();

    if (!Array.isArray(projects) || projects.length === 0) {
      container.innerHTML = '<div class="col">No projects found.</div>';
      return;
    }

    container.innerHTML = projects.map(p => `
      <div class="col">
        <div class="card h-100 listing-card">
          <div class="card-img-top bg-light text-center py-3">
            <img src="${escapeHtml(p.image_url || 'https://via.placeholder.com/500x250')}" alt="${escapeHtml(p.title)}"
                 class="img-fluid" style="height:180px; width:100%; object-fit:cover;">
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(p.title)}</h5>
            <p class="card-text text-muted small flex-grow-1">${escapeHtml((p.description || '').slice(0,120))}</p>
            <div class="d-flex justify-content-between align-items-center mt-2">
              <span class="badge bg-info">${escapeHtml(p.difficulty || '')}</span>
              <button class="btn btn-sm btn-outline-primary" onclick="openProject(${p.id})">View</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="col text-danger">Error loading projects</div>`;
  }
}

// ====== OPEN PROJECT (details) ======
async function openProject(id) {
  try {
    const res = await fetch(`${apiUrl}/projects/${id}`);
    if (!res.ok) throw new Error('Project not found');
    const p = await res.json();

    // populate listing-detail page elements (adjust selectors to your HTML)
    const detail = document.getElementById('listing-detail');
    if (detail) {
      detail.querySelector('.card-title')?.replaceWith(createTextElement('h5', 'card-title', escapeHtml(p.title)));
      detail.querySelector('.listing-desc')?.replaceWith(createTextElement('p', 'listing-desc', escapeHtml(p.description || '')));
      // replace any other detail fields you have
    }

    // show the detail page (your existing function)
    showPage('listing-detail');

  } catch (err) {
    console.error(err);
    alert('Could not load project details.');
  }
}

function createTextElement(tag, className, innerText){
  const el = document.createElement(tag);
  el.className = className;
  el.innerText = innerText;
  return el;
}

// ====== CREATE-LISTING FORM HANDLER ======
(function wireCreateListing() {
  const form = document.getElementById('createListingForm');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    // TODO: replace owner_id with real logged-in user id
    const payload = {
      owner_id: 1,
      title: form.querySelector('[name="title"]').value.trim(),
      category: form.querySelector('[name="category"]').value,
      project_type: form.querySelector('[name="project_type"]').value,
      difficulty: form.querySelector('[name="difficulty"]').value,
      description: form.querySelector('[name="description"]').value.trim(),
      location: form.querySelector('[name="location"]').value.trim(),
      phone: form.querySelector('[name="phone"]').value.trim()
    };

    try {
      const res = await fetch(`${apiUrl}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || res.statusText || 'Failed to create');
      }
      const created = await res.json();
      console.log('Project created:', created);
      // go back to marketplace and refresh
      showPage('marketplace');
      if (typeof loadProjects === 'function') loadProjects();
      // brief feedback
      alert('Project created successfully');
      form.reset();
    } catch (err) {
      console.error(err);
      alert('Create failed: ' + err.message);
    }
  });
})();

// add submitCollaborationRequest handler
function submitCollaborationRequest() {
  const form = document.getElementById('collaboratorRequestForm');
  if (!form) return;

  // basic validation
  const requiredFields = form.querySelectorAll('[required]');
  let valid = true;
  requiredFields.forEach(f => {
    if (!f.value.trim()) {
      valid = false;
      f.classList.add('is-invalid');
    } else {
      f.classList.remove('is-invalid');
    }
  });
  if (!valid) return;

  // feedback + close modal
  const modalEl = document.getElementById('collaboratorModal');
  const submitBtn = modalEl.querySelector('.modal-footer .btn-primary');
  const original = submitBtn ? submitBtn.innerHTML : null;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';
  }

  setTimeout(() => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
    // hide modal using Bootstrap API if available
    if (window.bootstrap && modalEl) {
      const modalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
      modalInstance.hide();
    }
    alert('Collaboration request submitted.');
    form.reset();
  }, 1000);
}
