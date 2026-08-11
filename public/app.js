const form = document.getElementById('registrationForm');
const message = document.getElementById('formMessage');
const button = document.getElementById('submitBtn');

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message show ${type}`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    showMessage('Please complete all required fields.', 'error');
    return;
  }

  button.disabled = true;
  button.querySelector('span').textContent = 'Submitting...';
  message.className = 'message';

  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.message || 'Registration failed.');

    showMessage(`Registration submitted successfully. Your application ID is ${result.applicationId}. Please keep it for your records.`, 'success');
    form.reset();
    document.getElementById('registration').scrollIntoView({behavior:'smooth', block:'start'});
  } catch (err) {
    showMessage(err.message || 'Registration failed. Please make sure the server is running and try again.', 'error');
  } finally {
    button.disabled = false;
    button.querySelector('span').textContent = 'Submit Registration';
  }
});
