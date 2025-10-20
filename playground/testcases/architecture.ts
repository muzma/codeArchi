import { TestCase } from "../SingleTestCase";

export const ARCHITECTURE_DIAGRAM_TESTCASES: TestCase[] = [
  // Official Mermaid Architecture Examples
  {
    name: "Basic Architecture Example",
    definition: `architecture-beta
    group public_api(cloud)[Public API]
    group private_api(cloud)[Private API] in public_api
    service database1(database)[My Database] in private_api`,
    type: "architecture-beta",
  },

  {
    name: "Simple Server Service",
    definition: `architecture-beta
    service myService(server)[My Server]`,
    type: "architecture-beta",
  },

  {
    name: "Directional Connections",
    definition: `architecture-beta
    service db(database)[My Database]
    service server(server)[My Server]
    db:R -- L:server
    db:T -- L:server`,
    type: "architecture-beta",
  },

  {
    name: "Group to Group Connections",
    definition: `architecture-beta
    group subnet(cloud)[Subnet]
    group gateway(cloud)[Gateway]
    subnet:R --> L:gateway`,
    type: "architecture-beta",
  },

  {
    name: "Server to Subnet Group",
    definition: `architecture-beta
    service server(server)[My Server]
    group subnet(cloud)[Subnet]
    server{group}:B --> T:subnet{group}`,
    type: "architecture-beta",
  },

  {
    name: "Junction Point",
    definition: `architecture-beta
    service server1(server)[Server 1]
    service server2(server)[Server 2]
    service server3(server)[Server 3]
    junction junc1

    server1 --> junc1
    junc1 --> server2
    junc1 --> server3`,
    type: "architecture-beta",
  },

  // Comprehensive Test Cases
  {
    name: "Simple Architecture - API and Database",
    definition: `architecture-beta
    service api(server)[API Gateway]
    service db(database)[PostgreSQL]
    api:R --> L:db`,
    type: "architecture-beta",
  },

  {
    name: "Grouped Services - AWS Cloud",
    definition: `architecture-beta
    group cloud(cloud)[AWS Cloud]
    service api(server)[API] in cloud
    service db(database)[RDS] in cloud
    api:R --> L:db`,
    type: "architecture-beta",
  },

  {
    name: "Complex Architecture - Multi-tier Application",
    definition: `architecture-beta
    group frontend(cloud)[Frontend]
    group backend(cloud)[Backend]
    group data(cloud)[Data Layer]

    service web(server)[Web Server] in frontend
    service api(server)[API Gateway] in backend
    service auth(server)[Auth Service] in backend
    service db(database)[PostgreSQL] in data
    service cache(database)[Redis] in data

    web:R --> L:api
    api:R --> L:auth
    api:R --> L:db
    auth:R --> L:cache`,
    type: "architecture-beta",
  },

  {
    name: "Service Types - Various Infrastructure Components",
    definition: `architecture-beta
    group infrastructure(cloud)[Infrastructure]

    service web(server)[Load Balancer] in infrastructure
    service app(server)[Application Server] in infrastructure
    service db(database)[MySQL Database] in infrastructure
    service queue(queue)[Message Queue] in infrastructure
    service cache(cache)[Redis Cache] in infrastructure
    service auth(auth)[Authentication Service] in infrastructure

    web:R --> L:app
    app:R --> L:db
    app:T --> B:queue
    app:L --> R:cache
    app:R --> L:auth`,
    type: "architecture-beta",
  },

  {
    name: "Edge Cases - Missing Labels",
    definition: `architecture-beta
    service api(server)
    service db(database)
    service cache(cache)
    api --> db
    db --> cache`,
    type: "architecture-beta",
  },

  {
    name: "Edge Cases - Circular Dependencies",
    definition: `architecture-beta
    service service1(server)[Service A]
    service service2(server)[Service B]
    service service3(server)[Service C]

    service1:R --> L:service2
    service2:R --> L:service3
    service3:R --> L:service1`,
    type: "architecture-beta",
  },

  {
    name: "Multi-Cloud Architecture",
    definition: `architecture-beta
    group aws(cloud)[AWS Cloud]
    group azure(cloud)[Azure Cloud]
    group gcp(cloud)[Google Cloud]

    service aws_api(server)[API Gateway] in aws
    service aws_db(database)[RDS] in aws
    service azure_func(server)[Function App] in azure
    service azure_db(database)[SQL Database] in azure
    service gcp_server(server)[Cloud Run] in gcp
    service gcp_db(database)[Cloud SQL] in gcp

    aws_api:R --> L:azure_func
    azure_func:T --> B:gcp_server
    aws_api:R --> L:aws_db
    azure_func:R --> L:azure_db
    gcp_server:R --> L:gcp_db`,
    type: "architecture-beta",
  },

  {
    name: "Microservices Architecture",
    definition: `architecture-beta
    group gateway(cloud)[API Gateway]
    group services(cloud)[Microservices]
    group data(cloud)[Data Layer]

    service gw(server)[API Gateway] in gateway

    service user_svc(server)[User Service] in services
    service order_svc(server)[Order Service] in services
    service payment_svc(server)[Payment Service] in services
    service notification_svc(server)[Notification Service] in services

    service user_db(database)[User DB] in data
    service order_db(database)[Order DB] in data
    service payment_db(database)[Payment DB] in data
    service cache(database)[Redis Cache] in data

    gw:R --> L:user_svc
    gw:R --> L:order_svc
    gw:R --> L:payment_svc
    gw:R --> L:notification_svc

    user_svc:R --> L:user_db
    order_svc:R --> L:order_db
    payment_svc:R --> L:payment_db

    user_svc:T --> B:cache
    order_svc:T --> B:cache
    payment_svc:T --> B:cache

    order_svc:R --> L:payment_svc
    payment_svc:R --> L:notification_svc`,
    type: "architecture-beta",
  },

  {
    name: "Nested Groups",
    definition: `architecture-beta
    group cloud(cloud)[AWS Cloud]
        group vpc(cloud)[VPC]
            group public(cloud)[Public Subnet]
                service lb(server)[Load Balancer] in public
                service web(server)[Web Server] in public
            group private(cloud)[Private Subnet]
                service app(server)[App Server] in private
                service db(database)[Database] in private

    lb:R --> L:web
    web:R --> L:app
    app:R --> L:db`,
    type: "architecture-beta",
  },

  {
    name: "Real-world E-commerce Architecture",
    definition: `architecture-beta
    group cdn(cloud)[CDN]
    group frontend(cloud)[Frontend Tier]
    group backend(cloud)[Backend Tier]
    group data(cloud)[Data Tier]
    group external(cloud)[External Services]

    service cdn_service(server)[CloudFront CDN] in cdn

    service web(server)[Web Application] in frontend
    service mobile(server)[Mobile App] in frontend

    service api(server)[API Gateway] in backend
    service user_svc(server)[User Service] in backend
    service product_svc(server)[Product Service] in backend
    service order_svc(server)[Order Service] in backend
    service payment_svc(server)[Payment Service] in backend
    service notification_svc(server)[Notification Service] in backend

    service user_db(database)[User Database] in data
    service product_db(database)[Product Database] in data
    service order_db(database)[Order Database] in data
    service cache(database)[Redis Cache] in data
    service search(database)[Elasticsearch] in data

    service email(server)[Email Service] in external
    service sms(server)[SMS Service] in external
    service payment_gateway(server)[Payment Gateway] in external

    cdn_service:R --> L:web
    cdn_service:R --> L:mobile

    web:R --> L:api
    mobile:R --> L:api

    api:R --> L:user_svc
    api:R --> L:product_svc
    api:R --> L:order_svc
    api:R --> L:payment_svc
    api:R --> L:notification_svc

    user_svc:R --> L:user_db
    user_svc:T --> B:cache

    product_svc:R --> L:product_db
    product_svc:R --> L:search
    product_svc:T --> B:cache

    order_svc:R --> L:order_db
    order_svc:R --> L:user_svc
    order_svc:T --> B:cache

    payment_svc:R --> L:payment_gateway
    payment_svc:R --> L:order_svc

    notification_svc:R --> L:email
    notification_svc:R --> L:sms`,
    type: "architecture-beta",
  },
];