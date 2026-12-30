import fs from "fs";
import path from "path";

const artifactPath = path.join(process.cwd(), "src", "data", "model-artifact.json");
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));

function sigmoid(z) {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const e = Math.exp(z);
  return e / (1 + e);
}

function predictFromArtifact(inputs) {
  const raw = {};
  for (const col of artifact.featureNames) raw[col] = 0;

  raw["SeniorCitizen"] = inputs.SeniorCitizen ? 1 : 0;
  raw["tenure"] = Number(inputs.tenure);
  raw["MonthlyCharges"] = Number(inputs.MonthlyCharges);
  raw["TotalCharges"] = Number(inputs.TotalCharges);

  const oneHot = {
    gender: inputs.gender,
    Partner: inputs.Partner,
    Dependents: inputs.Dependents,
    PhoneService: inputs.PhoneService,
    MultipleLines: inputs.MultipleLines,
    InternetService: inputs.InternetService,
    OnlineSecurity: inputs.OnlineSecurity,
    OnlineBackup: inputs.OnlineBackup,
    DeviceProtection: inputs.DeviceProtection,
    TechSupport: inputs.TechSupport,
    StreamingTV: inputs.StreamingTV,
    StreamingMovies: inputs.StreamingMovies,
    Contract: inputs.Contract,
    PaperlessBilling: inputs.PaperlessBilling,
    PaymentMethod: inputs.PaymentMethod,
  };

  for (const [k, v] of Object.entries(oneHot)) {
    const col = `${k}_${v}`;
    if (col in raw) raw[col] = 1;
  }

  artifact.numericCols.forEach((col, i) => {
    raw[col] = (raw[col] - artifact.scalerMean[i]) / artifact.scalerScale[i];
  });

  let z = artifact.intercept;
  artifact.featureNames.forEach((col, i) => {
    z += artifact.coefficients[i] * raw[col];
  });
  return sigmoid(z);
}

let maxErr = 0;
for (const sample of artifact.parityFixtures) {
  const got = predictFromArtifact(sample.inputs);
  const diff = Math.abs(got - sample.expectedProb);
  if (diff > maxErr) maxErr = diff;
  if (diff > 1e-10) {
    console.error(`PARITY FAIL for ${sample.customerID}: got=${got}, expected=${sample.expectedProb}, diff=${diff}`);
    process.exit(1);
  }
}

console.log(`ML PARITY OK across ${artifact.parityFixtures.length} sklearn test fixtures (max abs diff = ${maxErr.toExponential(2)})`);
