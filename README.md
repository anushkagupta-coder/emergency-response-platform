## ⚙️ How the System Works

ResQAI follows an event-driven architecture that connects the citizen-facing application, Spring Boot backend, PostgreSQL database, and Python-based AI orchestration service.

The system processes an emergency report through the following workflow:

### 1. User Registration and Authentication

- Citizens and administrators access the platform through their respective interfaces.
- Users register and log in using their credentials.
- The Spring Boot backend validates login credentials and generates a JWT token.
- The JWT authentication filter validates incoming authenticated requests and identifies the user.
- Role-based authorization controls access to protected operations.

### 2. Emergency Incident Reporting

- A citizen submits an emergency report through the user dashboard.
- The report contains information such as incident type, description, severity, number of affected people, and geographical coordinates (latitude and longitude).
- The frontend sends the incident data to the Spring Boot REST API.
- The backend validates and saves the incident in PostgreSQL.
- A newly created incident is assigned an initial status and a creation timestamp.

### 3. Automatic AI Analysis Trigger

Once an incident is successfully saved:

- Spring Boot publishes an `IncidentCreatedEvent`.
- The `AIIncidentEventListener` listens for this event.
- When the event is received, it invokes the `AIOrchestrationService`.
- The incident status is updated to `ANALYZING`.
- The orchestration service retrieves the incident details, available emergency resources, and eligible emergency hospitals from the database.
- It prepares the data and sends an HTTP POST request to the FastAPI AI service at `/analyze`.

This event-driven approach automatically starts AI analysis after an incident is created, without requiring the citizen to manually initiate the AI workflow.

### 4. Multi-Agent AI Processing Using LangGraph

The FastAPI service receives the incident information, available resources, and available hospitals.

It initializes the LangGraph state and executes a multi-agent workflow consisting of the following stages:

**A. Incident Triage Agent**

- Analyses the reported emergency.
- Evaluates the incident information and determines its severity and urgency.
- Produces a structured triage result for subsequent agents.

**B. Emergency Resource Selection Agent**

- Receives the incident details and triage result.
- Examines the available emergency resources.
- Evaluates resource suitability and geographical proximity.
- Uses distance calculations, including the Haversine formula, to support geographical selection.
- Recommends a suitable emergency resource, if one is available.

**C. Hospital Selection Agent**

- Receives the incident details and triage result.
- Analyses the available hospital information.
- Evaluates hospital suitability and availability.
- Recommends an appropriate hospital for the incident.

### 5. Conflict Detection and Replanning

After resource and hospital selection, LangGraph executes a conflict-checking stage.

- Checks whether a suitable emergency resource was selected.
- Checks whether a suitable hospital was selected.
- Identifies missing resource or hospital recommendations.
- If a conflict is detected, the workflow can return to the resource-selection stage for another attempt.
- The workflow allows a maximum of two replanning attempts.
- Once the workflow is completed, it generates a consolidated response plan.

The generated plan contains the incident information, triage result, resource recommendation, hospital recommendation, conflicts (if any), and a status of `READY_FOR_APPROVAL`.

### 6. AI Response and Backend Integration

- FastAPI returns the AI analysis result to the Spring Boot orchestration service.
- The backend processes the returned triage, resource, hospital, and response-plan information.
- The response-planning functionality manages the generated plan and its associated incident.
- The incident and response-plan statuses are updated to reflect the analysis and approval workflow.
- If AI analysis fails, the backend logs the error and restores the incident status to `ACTIVE`, allowing further handling or retry.

### 7. Administrator Review and Approval

The administrator dashboard provides centralized visibility into incidents and generated response plans.

The administrator can:

- View reported incidents.
- Review AI-generated triage results.
- Examine recommended emergency resources and hospitals.
- View pending response plans.
- Approve or reject a response plan.
- Mark an approved response as completed.

AI recommendations are not treated as automatic dispatch decisions. The administrator retains control over the approval process.

### 8. Dispatch and Response Monitoring

After a response plan is approved:

- The backend updates the response-plan status.
- The selected resource and hospital information are associated with the approved plan.
- The incident status is updated according to the response workflow.
- The administrator can manage the response lifecycle and mark it as completed.
- Citizens can view their reported incidents and their current response status through the user dashboard.

---

## 🔄 Complete System Workflow

```text
Citizen
   |
   v
Register / Login
   |
   v
Submit Emergency Report
   |
   v
Next.js Frontend
   |
   v
Spring Boot REST API
   |
   v
Save Incident in PostgreSQL
   |
   v
Publish IncidentCreatedEvent
   |
   v
AIIncidentEventListener
   |
   v
AIOrchestrationService
   |
   +----------------------------+
   |                            |
   v                            v
Available Resources       Available Hospitals
   |                            |
   +-------------+--------------+
                 |
                 v
          FastAPI AI Service
                 |
                 v
           LangGraph Workflow
                 |
                 v
          Incident Triage Agent
                 |
                 v
       Resource Selection Agent
                 |
                 v
        Hospital Selection Agent
                 |
                 v
          Conflict Detection
                 |
          +------+------+
          |             |
       Conflict       No Conflict
          |             |
          v             |
    Replanning           |
    (Max 2 times)        |
          |             |
          +------<------+
                 |
                 v
       Generate Response Plan
                 |
                 v
       Return AI Result to Java
                 |
                 v
       Administrator Dashboard
                 |
                 v
        Review Response Plan
                 |
          +------+------+
          |             |
        Approve        Reject
          |             |
          v             v
   Manage Response   Update Plan
          |
          v
   Mark as Completed
          |
          v
   Update Incident Status
          |
          v
   Citizen Views Status
```

## 🧩 Core Architecture

| Layer | Responsibility | Technology |
|---|---|---|
| Presentation Layer | Citizen and administrator interfaces | Next.js, React, TypeScript, Tailwind CSS |
| Backend Layer | Authentication, incident management, resources, hospitals, dispatch and response planning | Java, Spring Boot |
| AI Processing Layer | Incident triage, resource selection, hospital selection and workflow orchestration | Python, FastAPI, LangGraph |
| Data Layer | Persistent storage of users, incidents, resources, hospitals and response plans | PostgreSQL |

## 🎯 Key Design Principles

- **Event-Driven Processing:** Incident creation automatically triggers the AI analysis workflow through Spring application events.
- **Multi-Agent Orchestration:** Separate AI agents handle triage, emergency resource selection, and hospital selection.
- **Conflict-Aware Planning:** The LangGraph workflow checks recommendations and supports bounded replanning.
- **Human-in-the-Loop:** Administrators review and approve AI-generated response plans before dispatch.
- **Centralized Management:** Incidents, hospitals, emergency resources, and response plans are managed through the backend.
- **Secure Access:** JWT-based authentication and role-based authorization protect application operations.
