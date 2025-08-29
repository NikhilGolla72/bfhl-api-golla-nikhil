import express from "express";
import bodyParser from "body-parser";
import cors from "cors";

const application = express();

application.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
application.use(bodyParser.json({ limit: '10mb' }));
application.use(bodyParser.urlencoded({ extended: true }));

const PERSONAL_INFO = {
  fullName: "golla_nikhil",
  birthDate: "22062004",
  emailAddress: "nikhil.2022@vitstudent.ac.in",
  registrationNumber: "22BCT0318"
};

class DataClassifier {
  static isNumericValue(value) {
    return /^-?\d+$/.test(String(value));
  }
  static isAlphabeticalString(value) {
    return /^[a-zA-Z]+$/.test(String(value));
  }
  static isSpecialCharacter(value) {
    return !this.isNumericValue(value) && !this.isAlphabeticalString(value);
  }
  static determineNumberParity(numberString) {
    const numericValue = parseInt(numberString, 10);
    return numericValue % 2 === 0 ? 'even' : 'odd';
  }
}

class StringProcessor {
  static createAlternatingCaseString(alphabetArray) {
    if (!alphabetArray || alphabetArray.length === 0) {
      return "";
    }
    const combinedString = alphabetArray.join("").split("").reverse();
    return combinedString.map((character, position) => {
      return position % 2 === 0 ? character.toUpperCase() : character.toLowerCase();
    }).join("");
  }
  static convertToUppercase(stringArray) {
    return stringArray.map(str => str.toUpperCase());
  }
}

const validateRequestData = (request, response, next) => {
  const { data } = request.body;
  if (!data) {
    return response.status(400).json({
      is_success: false,
      error: "Missing required field 'data' in request body"
    });
  }
  if (!Array.isArray(data)) {
    return response.status(400).json({
      is_success: false,
      error: "Field 'data' must be an array"
    });
  }
  next();
};

const processInputData = (inputArray) => {
  const results = {
    oddNumbers: [],
    evenNumbers: [],
    alphabeticStrings: [],
    specialSymbols: [],
    numericalSum: 0
  };
  inputArray.forEach(element => {
    const elementString = String(element);
    if (DataClassifier.isNumericValue(elementString)) {
      const numericValue = parseInt(elementString, 10);
      results.numericalSum += numericValue;
      if (DataClassifier.determineNumberParity(elementString) === 'even') {
        results.evenNumbers.push(elementString);
      } else {
        results.oddNumbers.push(elementString);
      }
    } else if (DataClassifier.isAlphabeticalString(elementString)) {
      results.alphabeticStrings.push(elementString);
    } else {
      results.specialSymbols.push(elementString);
    }
  });
  return results;
};

application.post("/bfhl", validateRequestData, (request, response) => {
  try {
    const { data: inputData } = request.body;
    const processedResults = processInputData(inputData);
    const apiResponse = {
      is_success: true,
      user_id: `${PERSONAL_INFO.fullName}_${PERSONAL_INFO.birthDate}`,
      email: PERSONAL_INFO.emailAddress,
      roll_number: PERSONAL_INFO.registrationNumber,
      odd_numbers: processedResults.oddNumbers,
      even_numbers: processedResults.evenNumbers,
      alphabets: StringProcessor.convertToUppercase(processedResults.alphabeticStrings),
      special_characters: processedResults.specialSymbols,
      sum: String(processedResults.numericalSum),
      concat_string: StringProcessor.createAlternatingCaseString(processedResults.alphabeticStrings)
    };
    return response.status(200).json(apiResponse);
  } catch (error) {
    return response.status(500).json({
      is_success: false,
      error: "Internal server error occurred while processing request",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

application.get("/health", (request, response) => {
  response.status(200).json({
    status: "operational",
    timestamp: new Date().toISOString(),
    service: "BFHL API"
  });
});

const SERVER_PORT = process.env.PORT || 3000;
application.listen(SERVER_PORT, () => {
  console.log(`BFHL API Server started on port ${SERVER_PORT}`);
});
