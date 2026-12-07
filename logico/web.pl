:- encoding(utf8).

% ==========================================
% 1. Importacion de librerias HTTP
% ==========================================

:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).

% ==========================================
% 2. Cargar las reglas del RBAC
% ==========================================

:- consult(rbac).

% ==========================================
% 3. Definicion de rutas HTTP
% ==========================================

:- http_handler(root(rbac/usuarios), http_usuarios, []).
:- http_handler(root(rbac/permisos), http_permisos, []).
:- http_handler(root(rbac/puede), http_puede, []).

% ==========================================
% 4. Obtener usuarios y roles
% ==========================================

http_usuarios(_Peticion) :-
    findall(
        _{usuario: U, rol: R},
        rol(U, R),
        Usuarios
    ),
    reply_json_dict(Usuarios).

% ==========================================
% 5. Obtener permisos de un usuario
% ==========================================

http_permisos(Peticion) :-
    http_parameters(Peticion, [
        usuario(U, [atom])
    ]),
    findall(P, puede(U, P), Todos),
    sort(Todos, Permisos),
    reply_json_dict(_{
        usuario: U,
        permisos: Permisos
    }).

% ==========================================
% 6. Consultar un permiso especifico
% ==========================================

http_puede(Peticion) :-
    http_parameters(Peticion, [
        usuario(U, [atom, default('')]),
        permiso(P, [atom])
    ]),
    decision(U, P, Decision),
    codigo(Decision, Codigo),
    reply_json_dict(
        _{decision: Decision},
        [status(Codigo)]
    ).

% ==========================================
% 7. Codigos de respuesta HTTP
% ==========================================

codigo(permitido, 200).
codigo(prohibido, 403).
codigo(no_identificado, 401).

% ==========================================
% 8. Iniciar servidor HTTP
% ==========================================

:- initialization(main, main).

main :-
    http_server(http_dispatch, [port(8000)]),
    writeln('Servidor Prolog iniciado en el puerto 8000'),
    thread_get_message(detener).