# BHU-DRISHTI AI — All-in-one SIH Prototype

## Integrated modules

- React/Vite dashboard + Flask REST API
- Secure session login with four role-specific workspaces
- RBAC enforced at both UI and API layers
- DM / Collector Command Center
- Tehsildar investigation workspace
- Patwari field verification workspace
- Citizen Land Passbook workspace
- Cadastral GIS + parcel GeoJSON
- Digital Land Twin + explainable AI risk factors
- OCR sample analysis + entity extraction
- Ownership / syndicate graph using NetworkX
- Satellite temporal-change demonstration
- Legal notice generation
- Patwari field reports + audit events
- Citizen alert simulation
- SHA-256 audit-chain verification
- Bhu-Mitra voice query endpoint
- Persistent runtime activity/field reports/notifications
- MongoDB-ready persistence with automatic local JSON fallback

## Demo login

All demo accounts use password `demo123`.

| Username | Role | Access |
|---|---|---|
| `dm` | District Magistrate | Full command center + all modules |
| `tehsildar` | Tehsildar | Investigation, GIS, OCR, graph, satellite, legal |
| `patwari` | Patwari | GIS + field verification |
| `citizen` | Citizen | Own-land passbook + alerts |

These are demonstration accounts only. Change them before any real deployment.

## Windows run

### 1. Backend

```powershell
cd backend
python -m pip install -r requirements.txt
python app.py
```

Backend:
`http://127.0.0.1:8000/api/health`

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:
`http://localhost:5173`

You can also run `backend/start.bat` after installing dependencies.

## MongoDB

MongoDB is **optional for the demo**. The project automatically uses a local JSON runtime store if no MongoDB URI is configured, so the app can run without an external database.

To enable MongoDB:

1. Create a MongoDB Atlas cluster.
2. Copy its connection URI.
3. Copy `backend/.env.example` to `backend/.env`.
4. Set:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
MONGODB_DB=bhu_drishti
FLASK_SECRET_KEY=<long-random-secret>
```

5. Restart Flask.
6. After login, the authorized Command Center can check `/api/db/status`.

The persistence layer stores users, field reports, notifications and activity in MongoDB when available; otherwise it stores them in `data/runtime_store.json`.

## Security notes

- Passwords are stored as Werkzeug password hashes, not plain text.
- Flask signed sessions are HTTP-only and SameSite=Lax.
- API routes enforce role permissions.
- Citizen parcel access is restricted to the citizen's assigned demo Khasra list.
- Production should use an organization identity provider, HTTPS, a strong secret, proper password policy, MFA/OTP and authorized government integrations.

## Demo-data disclaimer

Parcel records are synthetic demonstration data. Satellite analysis is a temporal-analysis demonstration and does not download live imagery. OCR, SMS, court, CERSAI, identity and government land-record connections are simulated/local integrations and must be replaced by authorized production services before deployment.

## Citizen account registration

The login screen now includes **Create Account** for citizens.

- Public registration creates only the `citizen` role.
- DM, Tehsildar and Patwari accounts remain provisioned by an administrator/demo seed.
- Passwords are stored as secure password hashes, never plaintext.
- MongoDB is used automatically when `MONGODB_URI` is configured; otherwise the existing local JSON fallback persists accounts in `data/runtime_store.json`.
- After registration, the user is returned to Sign In and can log in with the new account.

For production, add email/mobile verification (OTP), rate limiting, CSRF/session hardening, password reset and an administrator approval workflow before exposing the application publicly.
