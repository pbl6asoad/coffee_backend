CREATE ROLE krug_auth LOGIN PASSWORD 'auth_local';
CREATE DATABASE krug_auth OWNER krug_auth;

CREATE ROLE krug_sms LOGIN PASSWORD 'sms_local';
CREATE DATABASE krug_sms OWNER krug_sms;
