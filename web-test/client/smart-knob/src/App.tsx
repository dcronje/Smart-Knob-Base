import './App.css'
import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react"
import { OperationTypeNode } from "graphql";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";
import { MainLayout } from './components/MainLayout';

function App() {
  const httpLink = new HttpLink({ uri: "http://localhost:4000/graphql" })
  const wsLink = new GraphQLWsLink(
    createClient({
      url: "ws://localhost:4000/graphql",
    })
  );
  const splitLink = split(
    ({ operationType }) => {
      return operationType === OperationTypeNode.SUBSCRIPTION;
    },
    wsLink,
    httpLink
  );
  const client = new ApolloClient({
    link: splitLink,
    cache: new InMemoryCache(),
  })
  return (
    <ApolloProvider client={client}>
      <MainLayout />
    </ApolloProvider>

  )
}

export default App
