// utils/emailTemplates.js
const generateApplicationEmail = (applicationData) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Heliski Application Received</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 10px 10px;
        }
        .section {
            background: white;
            padding: 20px;
            margin: 15px 0;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .section-title {
            color: #667eea;
            font-weight: bold;
            margin-bottom: 15px;
            font-size: 18px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 5px;
        }
        .field {
            margin: 10px 0;
            display: flex;
        }
        .field-label {
            font-weight: bold;
            min-width: 150px;
            color: #555;
        }
        .field-value {
            flex: 1;
        }
        .highlight {
            background: #e3f2fd;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #2196f3;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding: 20px;
            background: #f5f5f5;
            border-radius: 8px;
            font-size: 14px;
            color: #666;
        }
        .status-badge {
            display: inline-block;
            padding: 5px 15px;
            background: #4caf50;
            color: white;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚁 New Heliski Application</h1>
        <p>A new subscription application has been submitted</p>
    </div>
    
    <div class="content">
        <div class="highlight">
            <strong>Application ID:</strong> ${applicationData._id}<br>
            <strong>Submitted:</strong> ${new Date().toLocaleString()}<br>
            <strong>Status:</strong> <span class="status-badge">NEW</span>
        </div>

        <div class="section">
            <div class="section-title">👤 Personal Information</div>
            <div class="field">
                <div class="field-label">User ID:</div>
                <div class="field-value">${
                  applicationData.userId || "N/A"
                }</div>
            </div>
            <div class="field">
                <div class="field-label">Full Name:</div>
                <div class="field-value">${applicationData.firstName} ${
    applicationData.lastName
  }</div>
            </div>
            <div class="field">
                <div class="field-label">Email:</div>
                <div class="field-value">${applicationData.email}</div>
            </div>
            <div class="field">
                <div class="field-label">Phone:</div>
                <div class="field-value">${applicationData.phone}</div>
            </div>
            <div class="field">
                <div class="field-label">WhatsApp:</div>
                <div class="field-value">${
                  applicationData.whatsapp || "N/A"
                }</div>
            </div>
            <div class="field">
                <div class="field-label">Country:</div>
                <div class="field-value">${applicationData.country}</div>
            </div>
            <div class="field">
                <div class="field-label">Gender:</div>
                <div class="field-value">${applicationData.gender}</div>
            </div>
            <div class="field">
                <div class="field-label">Age:</div>
                <div class="field-value">${applicationData.age}</div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">⛷️ Skiing Experience</div>
            <div class="field">
                <div class="field-label">Skill Level:</div>
                <div class="field-value">${applicationData.skillLevel}</div>
            </div>
            <div class="field">
                <div class="field-label">Heliski Experience:</div>
                <div class="field-value">${
                  applicationData.hasHeliskiExp ? "Yes" : "No"
                }</div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">📅 Trip Preferences</div>
            <div class="field">
                <div class="field-label">Number of People:</div>
                <div class="field-value">${applicationData.numPeople}</div>
            </div>
            <div class="field">
                <div class="field-label">Heli Days:</div>
                <div class="field-value">${
                  applicationData.numHellDays || "Not specified"
                }</div>
            </div>
            <div class="field">
                <div class="field-label">Preferred Dates:</div>
                <div class="field-value">${
                  applicationData.preferredDates || "Flexible"
                }</div>
            </div>
            <div class="field">
                <div class="field-label">Destinations:</div>
                <div class="field-value">${
                  applicationData.preferredDestinations?.join(", ") ||
                  "Any destination"
                }</div>
            </div>
            <div class="field">
                <div class="field-label">Readiness:</div>
                <div class="field-value">${
                  applicationData.readiness === "flexible-dates"
                    ? "Flexible with dates"
                    : "Flexible with destinations"
                }</div>
            </div>
        </div>

        ${
          applicationData.specialNotes
            ? `
        <div class="section">
            <div class="section-title">📝 Additional Notes</div>
            <div class="field-value">${applicationData.specialNotes}</div>
        </div>
        `
            : ""
        }

        <div class="footer">
            <p><strong>Action Required:</strong> Please review this application and contact the applicant within 48 hours.</p>
            <p>This email was automatically generated by the Heliski Booking System.</p>
        </div>
    </div>
</body>
</html>
  `;
};

module.exports = {
  generateApplicationEmail,
};
