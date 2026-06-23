document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('navigate').addEventListener('click', function() {
        window.location.href = 'status.html';
      });
    loadCriticality();
    loadVerticals();

    const verticalDropdown = document.getElementById('vertical');
    const subVerticalDropdown = document.getElementById('subVertical');

    if (verticalDropdown) {
        verticalDropdown.addEventListener('change', function () {
            loadSubVerticals(this.value);
        });
    }

    if (subVerticalDropdown) {
        subVerticalDropdown.addEventListener('change', function () {
            loadReviewers(document.getElementById('vertical').value, this.value);
        });
    }
});

function loadCriticality() {
    fetch('http://localhost:8000/api/getCriticality')
        .then(response => response.json())
        .then(data => {
            console.log(data);
            const criticalitySelect = document.getElementById('critical');
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.criticality;
                option.textContent = item.criticality;
                criticalitySelect.appendChild(option);
            });
        });
}

function loadVerticals() {
    fetch('http://localhost:8000/api/getVertical')
        .then(response => response.json())
        .then(data => {
            const verticalSelect = document.getElementById('vertical');
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.vertical_id;
                option.textContent = item.vertical;
                verticalSelect.appendChild(option);
            });
        });
}

function loadSubVerticals(verticalId) {
  
    const subVerticalSelect = document.getElementById('subVertical');
    subVerticalSelect.innerHTML = '<option>Select Sub Vertical</option>';

    fetch(`http://localhost:8000/api/getSubVerticals?verticalId=${verticalId}`)
        .then(response => response.json())
        .then(data => {
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.sub_vertical;
                option.textContent = item.sub_vertical;
                subVerticalSelect.appendChild(option);
            });
          
        })
        .catch(error => {
            console.error('Error fetching sub verticals:', error);
        });
}

function loadReviewers(verticalId, subVertical) {
    console.log(verticalId);
    console.log(subVertical);
    const reviewerSelect = document.getElementById('reviewer');
    reviewerSelect.innerHTML = '<option>Select Reviewer</option>';
  
    const encodedSubVertical = encodeURIComponent(subVertical);
    console.log(encodedSubVertical);
    fetch(`http://localhost:8000/api/getReviewers?verticalId=${verticalId}&subVertical=${encodedSubVertical}`)
        .then(response => response.json())
        .then(data => {
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.emp_name;
                option.textContent = item.emp_name;
                reviewerSelect.appendChild(option);
            });
            reviewerSelect.disabled = false;
        })
        .catch(error => {
            console.error('Error fetching reviewers:', error);
        });
}


function submitForm() {
    // Get the form values
    const criticality = document.getElementById('critical').value;
    const subject = document.getElementById('subject').value;
    const description = quill.root.innerHTML.trim();  
    const verticalId = document.getElementById('vertical').value;
    const subVertical = document.getElementById('subVertical').value;
    const reviewer = document.getElementById('reviewer').value;

    // Validate the required fields
    if (!criticality || criticality === "Select Criticality") {
        alert("Please select a criticality.");
        return;
    }

    if (!subject.trim()) {
        alert("Please enter a subject.");
        return;
    }

    if (!description || description === "<p><br></p>") { 
        alert("Please enter a note.");
        return;
    }

    if (!verticalId || verticalId === "Select Vertical") {
        alert("Please select a vertical.");
        return;
    }

    if (!subVertical || subVertical === "Select Sub Vertical") {
        alert("Please select a sub vertical.");
        return;
    }

    if (!reviewer || reviewer === "Select Reviewer") {
        alert("Please select a reviewer.");
        return;
    }

    // Construct the form data object
    const formData = {
        criticality: criticality,
        subject: subject,
        description: description,
        verticalId: verticalId,
        subVertical: subVertical,
        reviewer: reviewer
    };

    // Submit the form data to the server
    fetch('http://localhost:8000/api/submitNote', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('Success:', data);
        
        alert('Note submitted successfully!');
    })
    .catch(error => {
        console.error('Error:', error);
        alert('There was an error submitting the note. Please try again.');
    });
}


