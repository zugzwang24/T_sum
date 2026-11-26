# T_sum

서울 상권 데이터를 바탕으로 업종별 추천, 상세 분석, 저장 및 비교 기능을 제공하는 서비스입니다.

## 로컬 실행

Docker Desktop과 Node.js가 필요합니다. 로컬에 설치된 PostgreSQL과의 충돌을 피하기 위해 개발용 DB는 `localhost:5433`을 사용합니다.

```powershell
docker compose up -d

Copy-Item backend/.env.example backend/.env -ErrorAction Ignore

Set-Location backend
npm install
npm run prisma:generate
npm run prisma:migrate:deploy
npm run db:seed
npm start
```

새 터미널에서 프론트엔드를 실행합니다.

```powershell
Set-Location frontend
npm install
npm run dev
```

- 프론트엔드: <http://localhost:5173>
- 백엔드 API: <http://localhost:4000/api>
- 상태 확인: <http://localhost:4000/api/health>

DB가 잠시 내려가면 추천, 메타, 상세, 상권 비교 조회는 CSV 데이터로 자동 전환됩니다. 이때 health 응답은 `status: "degraded"`와 `database.connected: false`를 표시합니다. 회원가입, 로그인, 저장, 비교함처럼 영속 저장이 필요한 기능은 DB가 복구될 때까지 HTTP 503을 반환합니다.

`backend/.env`에 이미 다른 `DATABASE_URL`이 있다면 아래 로컬 주소로 바꿔야 합니다.

```dotenv
DATABASE_URL=postgresql://t_sum_user:t_sum_password@localhost:5433/t_sum?schema=public
```

## DB 초기화 및 확인

마이그레이션과 CSV 시드 import는 최초 실행 시 반드시 한 번 수행합니다.

```powershell
Set-Location backend
npm run prisma:migrate:deploy
npm run db:seed
npx prisma migrate status
```

DB 컨테이너 상태와 로그는 다음 명령으로 확인할 수 있습니다.

```powershell
docker compose ps
docker compose logs postgres
```

## 배포 환경

배포 시에는 백엔드에 접근 가능한 PostgreSQL의 `DATABASE_URL`을 별도로 설정하고, 배포 과정에서 아래 명령을 순서대로 실행해야 합니다.

```bash
npm run prisma:migrate:deploy
npm run db:seed
npm start
```

프론트엔드의 `VITE_API_BASE_URL`에는 실제 백엔드의 `/api` 주소를 설정합니다. 비밀키와 운영 DB 접속 정보는 `.env` 파일을 커밋하지 말고 배포 서비스의 환경 변수로 관리합니다.
