-- Country Catalog schema

CREATE TABLE IF NOT EXISTS country (
    country_id   INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) PRIMARY KEY,
    country_name VARCHAR(30) NOT NULL,
    popular_site VARCHAR(50) NOT NULL,
    capital      VARCHAR(30) NOT NULL,
    population   INTEGER     NOT NULL CHECK (population >= 0),
    visited      VARCHAR(1)  CHECK (visited IN ('Y', 'N'))
);

-- Login accounts (passwords are stored as bcrypt hashes, never plain text)
CREATE TABLE IF NOT EXISTS app_user (
    user_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL
);
